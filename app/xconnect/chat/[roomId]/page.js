'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../../lib/supabase';

function asLocalTime(value) {
  try {
    return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function XConnectChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params?.roomId;

  const [accessToken, setAccessToken] = useState('');
  const [userId, setUserId] = useState('');
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const peerId = useMemo(() => {
    if (!room || !userId) return '';
    return room.participant_1 === userId ? room.participant_2 : room.participant_1;
  }, [room, userId]);

  useEffect(() => {
    if (!roomId) return undefined;
    let mounted = true;
    let channel;

    async function loadRoom() {
      setLoading(true);
      setError('');

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      const currentUserId = sessionData?.session?.user?.id;

      if (sessionError || !token || !currentUserId) {
        router.replace('/login');
        return;
      }

      if (!mounted) return;
      setAccessToken(token);
      setUserId(currentUserId);

      const headers = { Authorization: `Bearer ${token}` };
      const [roomRes, messageRes] = await Promise.all([
        fetch(`/api/xconnect/rooms/${roomId}`, { headers, cache: 'no-store' }),
        fetch(`/api/xconnect/rooms/${roomId}/messages`, { headers, cache: 'no-store' }),
      ]);

      const roomData = await roomRes.json();
      const messageData = await messageRes.json();

      if (!roomRes.ok) {
        setError(roomData.error || 'Room unavailable');
        setLoading(false);
        return;
      }

      if (!messageRes.ok) {
        setError(messageData.error || 'Unable to load messages');
        setLoading(false);
        return;
      }

      if (!mounted) return;
      setRoom(roomData.room || null);
      setMessages(messageData.messages || []);
      setLoading(false);

      channel = supabase
        .channel(`xconnect-room-${roomId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `room_id=eq.${roomId}`,
          },
          (payload) => {
            setMessages((prev) => {
              const exists = prev.some((item) => String(item.id) === String(payload.new.id));
              if (exists) return prev;
              return [...prev, payload.new];
            });
          }
        )
        .subscribe();
    }

    loadRoom().catch(() => {
      if (mounted) {
        setError('Failed to load room');
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [roomId, router]);

  async function sendMessage(event) {
    event.preventDefault();
    if (!accessToken || !text.trim()) return;

    setSending(true);
    setError('');
    try {
      const response = await fetch(`/api/xconnect/rooms/${roomId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: text }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Failed to send message');
        return;
      }
      setText('');
      setMessages((prev) => {
        const exists = prev.some((item) => String(item.id) === String(data.message?.id));
        return exists ? prev : [...prev, data.message];
      });
    } catch (sendError) {
      setError('Failed to send message');
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-200">Loading room...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black p-4 text-white md:p-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="rounded-2xl border border-cyan-900 bg-slate-900 p-4">
          <h1 className="text-xl font-semibold text-cyan-300">XConnect Chat Room</h1>
          <p className="mt-1 text-xs text-slate-300">Room: {roomId}</p>
          {peerId && <p className="mt-1 text-xs text-slate-400">Peer: {peerId}</p>}
          {error && <p className="mt-2 rounded-lg border border-red-500/50 bg-red-950/50 px-3 py-2 text-sm text-red-200">{error}</p>}
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <div className="h-[420px] space-y-2 overflow-y-auto rounded-xl bg-slate-950 p-3">
            {!messages.length && <p className="text-sm text-slate-300">No messages yet.</p>}
            {messages.map((message) => {
              const mine = message.sender_id === userId;
              return (
                <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${
                      mine ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-100'
                    }`}
                  >
                    <p>{message.content}</p>
                    <p className={`mt-1 text-[10px] ${mine ? 'text-slate-900/70' : 'text-slate-400'}`}>
                      {asLocalTime(message.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={sendMessage} className="mt-3 flex gap-2">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type a message..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none"
              maxLength={2000}
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
