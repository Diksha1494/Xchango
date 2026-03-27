'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import RatingModal from '../../../../components/xconnect/RatingModal';
import { getSocketClient } from '../../../../lib/socket/client';
import { createPeerConnection, getLocalMedia, stopMediaStream } from '../../../../lib/webrtc/peer';
import { readConnectionQuality } from '../../../../lib/webrtc/stats';

function getId(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return String(value._id || value.id || '');
}

export default function XConnectRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params?.roomId;

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([]);
  const [statusText, setStatusText] = useState('Connecting...');
  const [timerText, setTimerText] = useState('--:--');
  const [qualityText, setQualityText] = useState('Unknown');
  const [peerQualityText, setPeerQualityText] = useState('Unknown');
  const [typingUsers, setTypingUsers] = useState({});
  const [showRating, setShowRating] = useState(false);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [transferAmount, setTransferAmount] = useState(0);
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState('');

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const socketRef = useRef(null);
  const localStreamRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const offerSentRef = useRef(false);

  const requesterId = useMemo(() => getId(session?.requesterId), [session]);
  const providerId = useMemo(() => getId(session?.providerId), [session]);
  const isOfferer = useMemo(() => requesterId && user?._id && requesterId === user._id, [requesterId, user?._id]);
  const otherUserId = useMemo(
    () => (user?._id === requesterId ? providerId : requesterId),
    [providerId, requesterId, user?._id]
  );
  const typingIndicator = useMemo(() => Object.values(typingUsers).some(Boolean), [typingUsers]);

  useEffect(() => {
    if (!roomId) return;
    let mounted = true;

    (async () => {
      try {
        const [meRes, sessionRes] = await Promise.all([
          fetch('/api/auth/me', { cache: 'no-store' }),
          fetch(`/api/xconnect/sessions/${roomId}`, { cache: 'no-store' }),
        ]);
        if (!meRes.ok) {
          router.replace('/login');
          return;
        }
        if (!sessionRes.ok) {
          router.replace('/xconnect');
          return;
        }
        const meData = await meRes.json();
        const sessionData = await sessionRes.json();
        if (!mounted) return;
        setUser(meData.user || null);
        setSession(sessionData.session || null);
      } catch (error) {
        router.replace('/xconnect');
      }
    })();

    return () => {
      mounted = false;
    };
  }, [roomId, router]);

  useEffect(() => {
    if (!session?.duration) return undefined;
    const tick = () => {
      const start = session.startTime || session.start;
      if (!start) {
        setTimerText(`${session.duration}:00`);
        return;
      }
      const endTs = new Date(start).getTime() + session.duration * 60000;
      const remaining = Math.max(0, endTs - Date.now());
      const min = String(Math.floor(remaining / 60000)).padStart(2, '0');
      const sec = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');
      setTimerText(`${min}:${sec}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [session?.duration, session?.start, session?.startTime]);

  useEffect(() => {
    if (!session || !user?._id || !roomId) return undefined;

    let qualityTimer;
    let socket;
    const typingMap = {};

    const onParticipantJoined = async () => {
      if (!isOfferer || !peerRef.current || offerSentRef.current) return;
      offerSentRef.current = true;
      const offer = await peerRef.current.createOffer();
      await peerRef.current.setLocalDescription(offer);
      socket.emit('xconnect:webrtc-offer', { sessionId: roomId, offer, fromUserId: user._id });
    };

    const onOffer = async ({ offer }) => {
      if (!peerRef.current) return;
      await peerRef.current.setRemoteDescription(offer);
      const answer = await peerRef.current.createAnswer();
      await peerRef.current.setLocalDescription(answer);
      socket.emit('xconnect:webrtc-answer', { sessionId: roomId, answer, fromUserId: user._id });
    };

    const onAnswer = async ({ answer }) => {
      if (peerRef.current) {
        await peerRef.current.setRemoteDescription(answer);
      }
    };

    const onCandidate = async ({ candidate }) => {
      if (!peerRef.current || !candidate) return;
      try {
        await peerRef.current.addIceCandidate(candidate);
      } catch (error) {
        console.error('ICE candidate error:', error);
      }
    };

    const onChat = (message) => setMessages((prev) => [...prev, message]);
    const onStatus = ({ status }) => setStatusText(`Session ${status}`);
    const onTyping = ({ userId, typing }) => {
      typingMap[userId] = typing;
      setTypingUsers({ ...typingMap });
    };
    const onQuality = ({ userId, strength }) => {
      if (String(userId) !== String(user?._id)) {
        setPeerQualityText(strength || 'Unknown');
      }
    };

    (async () => {
      socket = await getSocketClient();
      socketRef.current = socket;
      if (!socket) {
        setStatusText('Realtime unavailable');
        return;
      }

      socket.emit('presence:online', { userId: user._id });
      socket.emit('xconnect:join-room', { sessionId: roomId, userId: user._id });

      const localStream = await getLocalMedia(session.mode || 'video');
      localStreamRef.current = localStream;
      if (localVideoRef.current) localVideoRef.current.srcObject = localStream;

      peerRef.current = createPeerConnection({
        localStream,
        onRemoteTrack: (remoteStream) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
          }
          setStatusText('Connected');
        },
        onIceCandidate: (candidate) =>
          socket.emit('xconnect:ice-candidate', { sessionId: roomId, candidate, fromUserId: user._id }),
      });

      socket.on('xconnect:participant-joined', onParticipantJoined);
      socket.on('xconnect:webrtc-offer', onOffer);
      socket.on('xconnect:webrtc-answer', onAnswer);
      socket.on('xconnect:ice-candidate', onCandidate);
      socket.on('xconnect:chat-message', onChat);
      socket.on('xconnect:session-status', onStatus);
      socket.on('xconnect:typing', onTyping);
      socket.on('xconnect:quality', onQuality);

      if (session.status === 'requested' && providerId === user._id) {
        await fetch(`/api/xconnect/sessions/${roomId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'accept' }),
        });
      }

      await fetch(`/api/xconnect/sessions/${roomId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start' }),
      });
      socket.emit('xconnect:session-status', { sessionId: roomId, status: 'active' });
      if (isOfferer) {
        setTimeout(() => onParticipantJoined().catch(() => null), 500);
      }

      qualityTimer = setInterval(async () => {
        const quality = await readConnectionQuality(peerRef.current);
        setQualityText(quality.strength);
        socket.emit('xconnect:quality', {
          sessionId: roomId,
          userId: user._id,
          rttMs: quality.rttMs,
          strength: quality.strength,
        });
      }, 5000);
    })();

    return () => {
      clearInterval(qualityTimer);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (socketRef.current) {
        socketRef.current.off('xconnect:participant-joined', onParticipantJoined);
        socketRef.current.off('xconnect:webrtc-offer', onOffer);
        socketRef.current.off('xconnect:webrtc-answer', onAnswer);
        socketRef.current.off('xconnect:ice-candidate', onCandidate);
        socketRef.current.off('xconnect:chat-message', onChat);
        socketRef.current.off('xconnect:session-status', onStatus);
        socketRef.current.off('xconnect:typing', onTyping);
        socketRef.current.off('xconnect:quality', onQuality);
      }
      if (peerRef.current) {
        peerRef.current.close();
        peerRef.current = null;
      }
      stopMediaStream(localStreamRef.current);
      localStreamRef.current = null;
    };
  }, [isOfferer, providerId, roomId, session, user?._id]);

  function onTypingChange(value) {
    setChatText(value);
    if (!socketRef.current || !user?._id || !roomId) return;
    socketRef.current.emit('xconnect:typing', { sessionId: roomId, userId: user._id, typing: true });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('xconnect:typing', { sessionId: roomId, userId: user._id, typing: false });
    }, 1200);
  }

  async function sendMessage(event) {
    event.preventDefault();
    const text = chatText.trim();
    if (!text || !socketRef.current) return;
    socketRef.current.emit('xconnect:chat-message', { sessionId: roomId, text, fromUserId: user?._id });
    socketRef.current.emit('xconnect:typing', { sessionId: roomId, userId: user._id, typing: false });
    setChatText('');
  }

  async function endSession() {
    try {
      const endRes = await fetch(`/api/xconnect/sessions/${roomId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'end' }),
      });
      const endData = await endRes.json();
      if (!endRes.ok) {
        setStatusText(endData.error || 'Unable to end session');
        return;
      }

      let coins = 0;
      if (['skill', 'live_class'].includes(session?.sessionType || session?.type) && requesterId === user?._id) {
        coins = transferAmount > 0 ? transferAmount : Math.max(1, Math.round((session?.duration || 30) / 10));
        await fetch('/api/xconnect/coins/transfer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: roomId, amount: coins }),
        });
      }

      setSession(endData.session);
      setStatusText(`Session completed${coins ? ` | ${coins} xcoins transferred` : ''}`);
      socketRef.current?.emit('xconnect:session-status', { sessionId: roomId, status: 'completed' });
      setShowRating(true);
    } catch (error) {
      setStatusText('Failed to end session');
    }
  }

  async function submitRating(ratingValue) {
    setRatingLoading(true);
    try {
      const response = await fetch(`/api/xconnect/sessions/${roomId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'rate', rating: ratingValue }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatusText(data.error || 'Unable to save rating');
        return;
      }
      setSession(data.session);
      setShowRating(false);
      router.push('/xconnect');
    } catch (error) {
      setStatusText('Failed to save rating');
    } finally {
      setRatingLoading(false);
    }
  }

  async function reportUser() {
    if (!reportReason.trim()) {
      setReportStatus('Please enter a report reason');
      return;
    }
    const response = await fetch('/api/xconnect/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: roomId, reason: reportReason }),
    });
    const data = await response.json();
    setReportStatus(response.ok ? `Report submitted (#${data.reportId})` : data.error || 'Report failed');
    if (response.ok) setReportReason('');
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black px-4 py-6 text-white md:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-lg">
          <h1 className="text-xl font-semibold">XConnect Room</h1>
          <p className="mt-1 text-sm text-slate-200">
            {session?.skill || 'Live session'} | {session?.sessionType === 'live_class' ? 'live class' : 'session'} | {session?.mode || 'video'} | {statusText}
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-cyan-900 px-2 py-1 text-cyan-200">Timer: {timerText}</span>
            <span className="rounded-full bg-sky-900 px-2 py-1 text-sky-200">Your Link: {qualityText}</span>
            <span className="rounded-full bg-indigo-900 px-2 py-1 text-indigo-200">Peer Link: {peerQualityText}</span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <section className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
                <video ref={localVideoRef} autoPlay muted playsInline className="h-64 w-full object-cover" />
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
                <video ref={remoteVideoRef} autoPlay playsInline className="h-64 w-full object-cover" />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="number"
                min={1}
                value={transferAmount}
                onChange={(e) => setTransferAmount(Number(e.target.value || 0))}
                className="w-40 rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white"
                placeholder="Coins"
              />
              <button onClick={endSession} className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-400">
                End Call
              </button>
              <button onClick={() => router.push('/xconnect')} className="rounded-xl border border-slate-500 px-4 py-2 text-sm text-slate-100">
                Back
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-lg">
            <h3 className="text-sm font-semibold">Live Chat</h3>
            <div className="mt-3 h-56 space-y-2 overflow-y-auto rounded-xl bg-slate-950 p-3">
              {!messages.length && <p className="text-xs text-slate-300">No messages yet.</p>}
              {messages.map((msg) => (
                <p key={msg.id} className="rounded-lg bg-slate-800 px-2 py-1 text-xs text-white">
                  <span className="font-semibold">{msg.fromUserId === user?._id ? 'You' : 'Peer'}:</span> {msg.text}
                </p>
              ))}
              {typingIndicator && <p className="text-xs text-amber-200">User is typing...</p>}
            </div>
            <form onSubmit={sendMessage} className="mt-3 flex gap-2">
              <input
                value={chatText}
                onChange={(e) => onTypingChange(e.target.value)}
                placeholder="Type message"
                className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
              />
              <button type="submit" className="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950">
                Send
              </button>
            </form>

            <div className="mt-4 rounded-xl border border-red-700 bg-red-950/60 p-3">
              <p className="text-xs font-semibold text-red-200">Report User ({otherUserId || 'peer'})</p>
              <textarea
                rows={2}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="mt-2 w-full rounded-lg border border-red-700 bg-slate-900 px-2 py-1 text-xs text-white"
                placeholder="Reason for report..."
              />
              <button onClick={reportUser} className="mt-2 rounded-lg bg-red-500 px-2 py-1 text-xs font-semibold text-white">
                Submit Report
              </button>
              {reportStatus && <p className="mt-1 text-xs text-red-100">{reportStatus}</p>}
            </div>
          </section>
        </div>
      </div>

      <RatingModal open={showRating} loading={ratingLoading} onSubmit={submitRating} onClose={() => setShowRating(false)} />
    </main>
  );
}
