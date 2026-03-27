'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import EmergencyConnectPanel from '../../components/xconnect/EmergencyConnectPanel';
import SkillRequestForm from '../../components/xconnect/SkillRequestForm';
import UserMatchList from '../../components/xconnect/UserMatchList';
import { getSocketClient } from '../../lib/socket/client';

function getId(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return String(value._id || value.id || '');
}

export default function XConnectPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [matches, setMatches] = useState([]);
  const [statusText, setStatusText] = useState('');
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [skillLoading, setSkillLoading] = useState(false);
  const [requestingTo, setRequestingTo] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [emergencyForm, setEmergencyForm] = useState({ type: '', location: '', mode: 'audio' });
  const [skillForm, setSkillForm] = useState({ skill: '', description: '', duration: 30, mode: 'video', sessionType: 'skill' });

  useEffect(() => {
    let mounted = true;

    const syncData = async () => {
      try {
        const [meRes, alertRes, sessionRes] = await Promise.all([
          fetch('/api/auth/me', { cache: 'no-store' }),
          fetch('/api/xconnect/emergency', { cache: 'no-store' }),
          fetch('/api/xconnect/sessions', { cache: 'no-store' }),
        ]);

        if (!meRes.ok) {
          router.replace('/login');
          return;
        }

        const meData = await meRes.json();
        const alertData = alertRes.ok ? await alertRes.json() : { alerts: [] };
        const sessionData = sessionRes.ok ? await sessionRes.json() : { sessions: [] };
        if (!mounted) return;
        setUser(meData.user || null);
        setAlerts(alertData.alerts || []);
        setSessions(sessionData.sessions || []);
      } catch (error) {
        console.error('XConnect sync error:', error);
      }
    };

    syncData();
    const timer = setInterval(syncData, 8000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [router]);

  useEffect(() => {
    if (!user?._id) return undefined;
    let socket;

    const onEmergencyNotify = (payload) => {
      setAlerts((prev) => [{ ...payload, _id: payload.emergencyId, connectStatus: 'pending' }, ...prev]);
      setStatusText(`Emergency alert: ${payload?.type || 'Unknown'}`);
    };
    const onSessionRequest = (session) => {
      const incomingType = session?.sessionType || session?.type;
      const incomingLabel = incomingType === 'live_class' ? 'live class' : 'skill swap';
      setSessions((prev) => [session, ...prev.filter((item) => getId(item._id) !== getId(session?._id))]);
      setStatusText(`New ${incomingLabel} request: ${session?.skill || 'Skill call'}`);
    };

    (async () => {
      socket = await getSocketClient();
      if (!socket) return;
      socket.emit('presence:online', { userId: user._id });
      socket.on('xconnect:emergency-notify', onEmergencyNotify);
      socket.on('xconnect:session-request', onSessionRequest);
    })();

    return () => {
      if (socket) {
        socket.off('xconnect:emergency-notify', onEmergencyNotify);
        socket.off('xconnect:session-request', onSessionRequest);
      }
    };
  }, [user?._id]);

  const pendingEmergencies = useMemo(
    () => alerts.filter((alert) => alert.connectStatus === 'pending' && getId(alert.userId) !== user?._id),
    [alerts, user?._id]
  );
  const pendingIncomingSkillSessions = useMemo(
    () =>
      sessions.filter(
        (session) => session.status === 'requested' && getId(session.providerId) === user?._id
      ),
    [sessions, user?._id]
  );
  const pendingOutgoingSkillSessions = useMemo(
    () =>
      sessions.filter(
        (session) => session.status === 'requested' && getId(session.requesterId) === user?._id
      ),
    [sessions, user?._id]
  );

  async function useCurrentLocation() {
    if (!navigator?.geolocation) {
      setStatusText('Geolocation not supported in this browser');
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setEmergencyForm((prev) => ({
          ...prev,
          location: `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)}`,
          locationCoords: { lat: latitude, lng: longitude },
        }));
        setGeoLoading(false);
      },
      () => {
        setStatusText('Unable to fetch current location');
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function triggerEmergency(event) {
    event.preventDefault();
    setEmergencyLoading(true);
    setStatusText('');
    try {
      const response = await fetch('/api/xconnect/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emergencyForm),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatusText(data.error || 'Unable to trigger emergency');
        return;
      }

      const socket = await getSocketClient();
      if (socket) {
        socket.emit('xconnect:emergency-alert', {
          emergencyId: data.emergency?._id,
          helperIds: (data.helpers || [])
            .map((helper) => getId(helper?._id || helper))
            .filter(Boolean),
          payload: {
            type: emergencyForm.type,
            location: emergencyForm.location,
            mode: emergencyForm.mode,
            requesterName: user?.name,
          },
        });
      }
      setStatusText(`Emergency alert sent to ${data.helpers?.length || 0} nearby helpers`);
    } catch (error) {
      setStatusText('Failed to trigger emergency');
    } finally {
      setEmergencyLoading(false);
    }
  }

  async function findMatches(event) {
    event.preventDefault();
    setSkillLoading(true);
    setStatusText('');
    try {
      const response = await fetch('/api/xconnect/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(skillForm),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatusText(data.error || 'Unable to find matches');
        return;
      }
      setMatches(data.matches || []);
      setStatusText(`Found ${data.matches?.length || 0} skill matches`);
    } catch (error) {
      setStatusText('Failed to fetch matches');
    } finally {
      setSkillLoading(false);
    }
  }

  async function requestSkillSession(match) {
    const targetId = getId(match?._id);
    if (!targetId) return;

    setRequestingTo(targetId);
    try {
      const response = await fetch('/api/xconnect/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          providerId: targetId,
          skill: skillForm.skill,
          description: skillForm.description,
          duration: skillForm.duration,
          mode: skillForm.mode,
          sessionType: skillForm.sessionType || 'skill',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatusText(data.error || 'Unable to send request');
        return;
      }

      setSessions((prev) => [data.session, ...prev.filter((item) => getId(item._id) !== getId(data.session?._id))]);
      const socket = await getSocketClient();
      socket?.emit('xconnect:session-request', {
        targetUserId: targetId,
        session: data.session,
      });
      setStatusText(skillForm.sessionType === 'live_class' ? 'Live class request sent' : 'Skill call request sent');
    } catch (error) {
      setStatusText('Failed to send skill request');
    } finally {
      setRequestingTo('');
    }
  }

  async function acceptSkillSession(sessionId) {
    const response = await fetch(`/api/xconnect/sessions/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'accept' }),
    });
    const data = await response.json();
    if (!response.ok) {
      setStatusText(data.error || 'Unable to accept request');
      return;
    }
    setSessions((prev) => prev.map((item) => (getId(item._id) === getId(sessionId) ? data.session : item)));
    router.push(`/xconnect/room/${sessionId}`);
  }

  async function acceptEmergency(emergencyId, mode = 'audio') {
    const response = await fetch('/api/xconnect/emergency/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emergencyId, mode }),
    });
    const data = await response.json();
    if (!response.ok) {
      setStatusText(data.error || 'Emergency already accepted');
      return;
    }
    router.push(`/xconnect/room/${data.sessionId}`);
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black px-4 py-6 text-white md:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-lg">
          <h1 className="text-2xl font-semibold text-cyan-300 tracking-tight">XConnect Skill Swap + Emergency</h1>
          <p className="mt-1 text-sm text-slate-200">Connect to swap skills on audio/video, plus emergency support.</p>
          {statusText && <p className="mt-2 text-sm font-medium text-amber-300">{statusText}</p>}
        </header>

        <section className="grid gap-4 lg:grid-cols-2">
          <SkillRequestForm
            form={skillForm}
            loading={skillLoading}
            onSubmit={findMatches}
            onChange={(event) => setSkillForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))}
          />
          <div className="rounded-2xl border border-cyan-800/60 bg-slate-950 p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-cyan-300">Skill Requests</h3>
            <div className="mt-3 space-y-3">
              {!pendingIncomingSkillSessions.length && !pendingOutgoingSkillSessions.length && (
                <p className="text-sm text-slate-200">No pending skill call requests.</p>
              )}

              {pendingIncomingSkillSessions.map((session) => (
                <article key={session._id} className="rounded-xl border border-cyan-800/70 bg-slate-900 p-3">
                  <p className="text-sm font-semibold text-cyan-300">
                    Incoming: {session.skill} ({session.mode || 'video'}) {session.sessionType === 'live_class' ? '| Live Class' : ''}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => acceptSkillSession(session._id)}
                      className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                    >
                      Accept & Join
                    </button>
                    <button
                      onClick={() => router.push(`/xconnect/room/${session._id}`)}
                      className="rounded-lg border border-cyan-400 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-slate-800"
                    >
                      Open Room
                    </button>
                  </div>
                </article>
              ))}

              {pendingOutgoingSkillSessions.map((session) => (
                <article key={session._id} className="rounded-xl border border-slate-700 bg-slate-900 p-3">
                  <p className="text-sm font-semibold text-slate-100">
                    Waiting: {session.skill} ({session.mode || 'video'}) {session.sessionType === 'live_class' ? '| Live Class' : ''}
                  </p>
                  <button
                    onClick={() => router.push(`/xconnect/room/${session._id}`)}
                    className="mt-2 rounded-lg border border-slate-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Open Room
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <UserMatchList matches={matches} sendingTo={requestingTo} onRequest={requestSkillSession} />

        <section className="space-y-3">
          <EmergencyConnectPanel
            form={emergencyForm}
            loading={emergencyLoading}
            onSubmit={triggerEmergency}
            onChange={(event) => setEmergencyForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))}
          />
          <button
            onClick={useCurrentLocation}
            disabled={geoLoading}
            className="w-full rounded-xl border border-red-700 bg-red-950/60 px-4 py-2 text-sm text-red-100 transition hover:bg-red-900 disabled:opacity-60"
          >
            {geoLoading ? 'Fetching location...' : 'Use Current Location'}
          </button>
        </section>

        <section className="rounded-2xl border border-red-800 bg-red-950/60 p-5 shadow-lg">
          <h3 className="text-lg font-semibold text-red-200">Emergency Alerts You Can Take</h3>
          <div className="mt-4 space-y-3">
            {!pendingEmergencies.length && <p className="text-sm text-red-100">No active nearby alerts.</p>}
            {pendingEmergencies.map((alert) => (
              <article key={alert._id} className="rounded-xl border border-red-700 bg-slate-900 p-4">
                <p className="text-sm font-semibold text-red-200">{alert.type || 'Emergency'} at {alert.location || 'Unknown location'}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => acceptEmergency(alert._id, 'audio')}
                    className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-400"
                  >
                    Accept Audio
                  </button>
                  <button
                    onClick={() => acceptEmergency(alert._id, 'video')}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-100 hover:bg-slate-800"
                  >
                    Accept Video
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
