'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

const AppContext = createContext(undefined);

const slugifyUsername = (value = '') =>
  String(value).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24) || `user_${Math.random().toString(36).slice(2, 8)}`;

const formatTime = (value) => (value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');

function mapProfileRow(profile, authUser = null) {
  if (!profile && !authUser) return null;
  const name = profile?.name || authUser?.user_metadata?.name || authUser?.user_metadata?.full_name || authUser?.email || 'User';
  return {
    id: profile?.id || authUser?.id,
    email: profile?.email || authUser?.email || '',
    name,
    username: profile?.username || slugifyUsername(name),
    avatar_url: profile?.avatar_url || authUser?.user_metadata?.avatar_url || '',
    profilePicture: profile?.avatar_url || authUser?.user_metadata?.avatar_url || '',
    bio: profile?.bio || '',
    college: profile?.college || '',
    profession: profile?.profession || '',
    working_at: profile?.working_at || '',
    workingAt: profile?.working_at || '',
    experience: profile?.experience || '',
    cv_link: profile?.cv_link || '',
    tokens: Number(profile?.tokens || 0),
    trust_score: Number(profile?.trust_score || 98),
    rating: Number(profile?.rating || 4.8),
    skills_offered: Array.isArray(profile?.skills_offered) ? profile.skills_offered : [],
    skills_wanted: Array.isArray(profile?.skills_wanted) ? profile.skills_wanted : [],
    created_at: profile?.created_at || authUser?.created_at || new Date().toISOString(),
  };
}

const mapNotification = (row) => ({ ...row, link: row.link || row.metadata?.link || '/dashboard' });
const isMissingTableError = (error, tableName) =>
  error?.code === 'PGRST205' && String(error?.message || '').includes(`public.${tableName}`);
const groupCommunities = (users, currentUserId) => Array.from(users.reduce((map, user) => {
  const college = String(user?.college || '').trim();
  if (!college) return map;
  const current = map.get(college) || { id: college.toLowerCase().replace(/\s+/g, '-'), college, membersCount: 0, isNew: false };
  current.membersCount += 1;
  current.isNew = current.membersCount >= 2 && user.id === currentUserId;
  map.set(college, current);
  return map;
}, new Map()).values()).sort((a, b) => b.membersCount - a.membersCount);

function buildConversations(connections, messages, profilesMap, currentUserId, onlineUserIds) {
  const partnerMap = new Map();

  connections.forEach((connection) => {
    const partnerId = connection.sender_id === currentUserId ? connection.receiver_id : connection.sender_id;
    if (partnerId) {
      partnerMap.set(partnerId, {
        id: connection.id,
        userId: partnerId,
        updated_at: connection.created_at,
        status: connection.status || 'pending',
      });
    }
  });

  messages.forEach((message) => {
    const partnerId = message.sender_id === currentUserId ? message.receiver_id : message.sender_id;
    if (!partnerId) return;
    if (!partnerMap.has(partnerId)) {
      partnerMap.set(partnerId, {
        id: `message-${partnerId}`,
        userId: partnerId,
        updated_at: message.created_at,
        status: 'accepted',
      });
    }
  });

  return Array.from(partnerMap.values()).map((entry) => {
    const partner = profilesMap.get(entry.userId);
    const chatMessages = messages
      .filter((m) => {
        const senderPartner = m.sender_id === currentUserId && m.receiver_id === entry.userId;
        const receiverPartner = m.receiver_id === currentUserId && m.sender_id === entry.userId;
        return senderPartner || receiverPartner;
      })
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((m) => ({
        id: m.id,
        text: m.message,
        sender: m.sender_id === currentUserId ? 'me' : 'them',
        sender_id: m.sender_id,
        receiver_id: m.receiver_id,
        created_at: m.created_at,
        time: formatTime(m.created_at),
        is_read: true,
      }));

    return {
      id: entry.id,
      chatId: entry.id,
      userId: entry.userId,
      name: partner?.name || 'User',
      username: partner?.username || 'user',
      avatar: partner?.avatar_url || '',
      avatar_url: partner?.avatar_url || '',
      college: partner?.college || '',
      isOnline: onlineUserIds.includes(entry.userId),
      status: entry.status,
      messages: chatMessages,
      updated_at: chatMessages[chatMessages.length - 1]?.created_at || entry.updated_at,
    };
  }).sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [walletTransactions, setWalletTransactions] = useState([]);
  const [reels, setReels] = useState([]);
  const [connections, setConnections] = useState([]);
  const [messages, setMessages] = useState([]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const subscriptionsRef = useRef([]);
  const lastBootstrappedUserRef = useRef(null);

  const profilesMap = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const mapSkillRow = useCallback((row) => ({ ...row, title: row.skill_title || row.title || '', posted_by_profile: profilesMap.get(row.user_id) || null }), [profilesMap]);
  const mapEmergencyRow = useCallback((row) => ({ ...row, requester: profilesMap.get(row.user_id) || null, helper: null, status: row.status || (row.is_resolved ? 'resolved' : 'pending') }), [profilesMap]);

  const cleanupSubscriptions = useCallback(() => {
    subscriptionsRef.current.forEach((channel) => supabase.removeChannel(channel));
    subscriptionsRef.current = [];
  }, []);

  const ensureProfile = useCallback(async (user) => {
    if (!user) return null;
    const meta = user.user_metadata || {};
    const payload = {
      id: user.id, email: user.email || '', name: meta.name || meta.full_name || user.email || 'User', username: meta.username || slugifyUsername(meta.name || meta.full_name || user.email || ''), avatar_url: meta.avatar_url || '', bio: meta.bio || '', college: meta.college || '', skills_offered: Array.isArray(meta.skillsOffered) ? meta.skillsOffered : [], skills_wanted: Array.isArray(meta.skillsWanted) ? meta.skillsWanted : [],
    };
    const { data, error: profileError } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' }).select('*').single();
    if (profileError) throw profileError;
    return data;
  }, []);

  const fetchProfiles = useCallback(async () => {
    const { data, error: profilesError } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (profilesError) throw profilesError;
    setUsers((data || []).map((profile) => mapProfileRow(profile)));
  }, []);

  const fetchCurrentProfile = useCallback(async (user) => {
    if (!user) {
      setCurrentUser(null);
      return null;
    }
    const profile = await ensureProfile(user);
    const mapped = mapProfileRow(profile, user);
    setCurrentUser(mapped);
    setUsers((prev) => [mapped, ...prev.filter((item) => item.id !== mapped.id)]);
    return mapped;
  }, [ensureProfile]);

  const fetchSkills = useCallback(async () => {
    const { data, error: skillsError } = await supabase.from('skill_posts').select('*').order('created_at', { ascending: false });
    if (skillsError) throw skillsError;
    setSkills((data || []).map(mapSkillRow));
  }, [mapSkillRow]);

  const fetchEmergencies = useCallback(async () => {
    const { data, error: emergenciesError } = await supabase.from('emergency_posts').select('*').order('created_at', { ascending: false });
    if (emergenciesError) throw emergenciesError;
    setEmergencies((data || []).map(mapEmergencyRow));
  }, [mapEmergencyRow]);

  const fetchNotifications = useCallback(async (userId) => {
    if (!userId) return setNotifications([]);
    const { data, error: notificationError } = await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50);
    if (notificationError) throw notificationError;
    setNotifications((data || []).map(mapNotification));
  }, []);

  const fetchWalletTransactions = useCallback(async (userId) => {
    setWalletTransactions([]);
  }, []);

  const fetchReels = useCallback(async () => {
    const joined = await supabase.from('reels').select('*, author:profiles!reels_user_id_fkey(*)').order('created_at', { ascending: false });
    if (!joined.error) {
      setReels((joined.data || []).map((item) => ({
        ...item,
        prompt: item.prompt || item.title || '',
        likes_count: Number(item.likes_count || 0),
        comments_count: Number(item.comments_count || 0),
        shares_count: Number(item.shares_count || 0),
      })));
      return;
    }

    const fallback = await supabase.from('reels').select('*').order('created_at', { ascending: false });
    if (fallback.error) throw fallback.error;

    setReels((fallback.data || []).map((item) => ({
      ...item,
      author: profilesMap.get(item.user_id) || null,
      prompt: item.prompt || item.title || '',
      likes_count: Number(item.likes_count || 0),
      comments_count: Number(item.comments_count || 0),
      shares_count: Number(item.shares_count || 0),
    })));
  }, [profilesMap]);

  const fetchChatsAndMessages = useCallback(async (userId) => {
    if (!userId) {
      setConnections([]);
      setMessages([]);
      return;
    }
    const { data: connectionRows, error: connectionsError } = await supabase
      .from('connections')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false });
    if (connectionsError) {
      if (isMissingTableError(connectionsError, 'connections')) {
        setConnections([]);
        setMessages([]);
        return;
      }
      throw connectionsError;
    }
    const { data: messageRows, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: true });
    if (messagesError) throw messagesError;
    setConnections(connectionRows || []);
    setMessages(messageRows || []);
  }, []);

  const bootstrap = useCallback(async (user) => {
    const nextUserId = user?.id || null;
    const isSameUser = lastBootstrappedUserRef.current === nextUserId;

    if (!user) {
      lastBootstrappedUserRef.current = null;
      setCurrentUser(null); setUsers([]); setSkills([]); setEmergencies([]); setNotifications([]); setWalletTransactions([]); setReels([]); setConnections([]); setMessages([]); setReady(true); setLoading(false); return;
    }
    if (!isSameUser) {
      setLoading(true);
    }
    setError('');
    try {
      await fetchCurrentProfile(user);
      await fetchProfiles();
      await Promise.all([fetchSkills(), fetchEmergencies(), fetchNotifications(user.id), fetchWalletTransactions(user.id), fetchReels(), fetchChatsAndMessages(user.id)]);
      lastBootstrappedUserRef.current = nextUserId;
    } catch (bootstrapError) {
      console.error('App bootstrap failed:', bootstrapError);
      setError(bootstrapError.message || 'Failed to load application data.');
    } finally {
      setReady(true);
      if (!isSameUser) {
        setLoading(false);
      }
    }
  }, [fetchChatsAndMessages, fetchCurrentProfile, fetchEmergencies, fetchNotifications, fetchProfiles, fetchReels, fetchSkills, fetchWalletTransactions]);

  const getOrCreateChat = useCallback(async (partnerId) => {
    if (!authUser?.id || !partnerId || authUser.id === partnerId) throw new Error('Invalid chat participant.');
    const { data: existing, error: lookupError } = await supabase
      .from('connections')
      .select('*')
      .or(`and(sender_id.eq.${authUser.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${authUser.id})`)
      .maybeSingle();
    if (lookupError && !isMissingTableError(lookupError, 'connections')) throw lookupError;
    if (existing) return existing;
    const { data: created, error: createError } = await supabase
      .from('connections')
      .insert({ sender_id: authUser.id, receiver_id: partnerId, status: 'accepted' })
      .select('*')
      .single();
    if (createError) throw createError;
    setConnections((prev) => [created, ...prev.filter((item) => item.id !== created.id)]);
    return created;
  }, [authUser?.id]);

  const createNotification = useCallback(async (payload) => {
    const { data, error: notificationError } = await supabase.from('notifications').insert(payload).select('*').single();
    if (notificationError) throw notificationError;
    return data;
  }, []);

  const syncTokenTransfer = useCallback(async ({ fromUserId, toUserId, amount, description }) => {
    if (!(amount > 0)) return;
    const sender = users.find((item) => item.id === fromUserId);
    const receiver = users.find((item) => item.id === toUserId);
    const senderTokens = Number(sender?.tokens || 0);
    const receiverTokens = Number(receiver?.tokens || 0);
    const debit = await supabase.from('profiles').update({ tokens: Math.max(0, senderTokens - amount) }).eq('id', fromUserId);
    if (debit.error) throw debit.error;
    const credit = await supabase.from('profiles').update({ tokens: receiverTokens + amount }).eq('id', toUserId);
    if (credit.error) throw credit.error;
    setWalletTransactions((prev) => [
      { id: `local-${Date.now()}-debit`, amount, type: 'Debit', description, reason: 'skill_connect', date: new Date().toISOString(), created_at: new Date().toISOString() },
      ...prev,
    ]);
    await Promise.all([fetchCurrentProfile(authUser), fetchProfiles()]);
  }, [authUser, fetchCurrentProfile, fetchProfiles, users]);

  const markNotificationRead = useCallback(async (notificationId) => {
    setNotifications((prev) => prev.map((item) => item.id === notificationId ? { ...item, is_read: true } : item));
    const { error: notificationError } = await supabase.from('notifications').update({ is_read: true }).eq('id', notificationId);
    if (notificationError) throw notificationError;
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    if (!authUser?.id) return;
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
    const { error: notificationError } = await supabase.from('notifications').update({ is_read: true }).eq('user_id', authUser.id).eq('is_read', false);
    if (notificationError) throw notificationError;
  }, [authUser?.id]);

  const uploadAvatar = useCallback(async (file) => {
    if (!authUser?.id || !file) throw new Error('Avatar upload requires an authenticated user.');
    const extension = file.name?.split('.').pop() || 'jpg';
    const filePath = `${authUser.id}/avatar.${extension}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file, { cacheControl: '3600', upsert: true });
    if (uploadError) throw uploadError;
    return supabase.storage.from('avatars').getPublicUrl(filePath).data.publicUrl;
  }, [authUser?.id]);

  const updateCurrentProfile = useCallback(async (updates) => {
    if (!authUser?.id) throw new Error('You need to be signed in.');
    const payload = {
      name: updates.name || currentUser?.name || '',
      username: slugifyUsername(updates.username || currentUser?.username || updates.name || currentUser?.name || ''),
      bio: updates.bio || '',
      college: updates.college || '',
      profession: updates.profession || '',
      working_at: updates.working_at || '',
      avatar_url: updates.avatar_url || currentUser?.avatar_url || '',
      skills_offered: Array.isArray(updates.skills_offered) ? updates.skills_offered : currentUser?.skills_offered || [],
      skills_wanted: Array.isArray(updates.skills_wanted) ? updates.skills_wanted : currentUser?.skills_wanted || [],
    };
    const { data, error: updateError } = await supabase.from('profiles').update(payload).eq('id', authUser.id).select('*').single();
    if (updateError) throw updateError;
    const mapped = mapProfileRow(data, authUser);
    setCurrentUser(mapped);
    setUsers((prev) => [mapped, ...prev.filter((item) => item.id !== mapped.id)]);
    return mapped;
  }, [authUser, currentUser]);

  const createSkill = useCallback(async (payload) => {
    if (!authUser?.id) throw new Error('You need to be signed in.');
    const insertPayload = {
      user_id: authUser.id,
      title: payload.title,
      description: payload.description,
      skill_type: payload.skill_type || payload.type || 'teach',
      media_url: payload.media_url || '',
      tokens_required: Number(payload.tokens_required || payload.xpointsRequired || 0),
      tokens_offered: Number(payload.tokens_offered || payload.tokens_required || payload.xpointsRequired || 0),
    };
    const { data, error: skillError } = await supabase.from('skill_posts').insert(insertPayload).select('*').single();
    if (skillError) throw skillError;
    setSkills((prev) => [mapSkillRow(data), ...prev.filter((item) => item.id !== data.id)]);
    return data;
  }, [authUser?.id, mapSkillRow]);

  const requestSkill = useCallback(async (skill) => {
    if (!authUser?.id || !currentUser) throw new Error('You need to be signed in.');
    if (!skill?.user_id) throw new Error('This skill post is unavailable.');
    if (skill.user_id === authUser.id) throw new Error('You cannot connect to your own post.');
    const cost = Number(skill.tokens_required || skill.tokens_offered || 0);
    if (cost > Number(currentUser.tokens || 0)) throw new Error('Insufficient XPoints balance.');
    const chat = await getOrCreateChat(skill.user_id);
    if (cost > 0) await syncTokenTransfer({ fromUserId: authUser.id, toUserId: skill.user_id, amount: cost, description: `Connected for ${skill.title || skill.skill_title}` });
    await createNotification({ user_id: skill.user_id, type: 'skill_accepted', message: `${currentUser.name} connected with your skill post "${skill.title}".`, link: `/dashboard/chats?userId=${authUser.id}` });
    return { chatId: chat.id, userId: skill.user_id, name: profilesMap.get(skill.user_id)?.name || 'User' };
  }, [authUser?.id, createNotification, currentUser, getOrCreateChat, profilesMap, syncTokenTransfer]);

  const createEmergency = useCallback(async (payload) => {
    if (!authUser?.id) throw new Error('You need to be signed in.');
    const insertPayload = { user_id: authUser.id, title: payload.title, description: payload.description, urgency_level: payload.urgency_level || payload.urgency || 'High', location: payload.location || '', mode: payload.mode || 'audio', contact_info: payload.contact_info || payload.location || '', is_resolved: false, status: 'pending' };
    const { data, error: emergencyError } = await supabase.from('emergency_posts').insert(insertPayload).select('*').single();
    if (emergencyError) throw emergencyError;
    setEmergencies((prev) => [mapEmergencyRow(data), ...prev.filter((item) => item.id !== data.id)]);
    return data;
  }, [authUser?.id, mapEmergencyRow]);

  const respondToEmergency = useCallback(async (emergency) => {
    if (!authUser?.id || !currentUser) throw new Error('You need to be signed in.');
    const chat = await getOrCreateChat(emergency.user_id);
    const { data, error: emergencyError } = await supabase.from('emergency_posts').update({ status: 'accepted' }).eq('id', emergency.id).select('*').single();
    if (emergencyError) throw emergencyError;
    await createNotification({ user_id: emergency.user_id, type: 'emergency_response', message: `${currentUser.name} responded to your emergency request "${emergency.title}".`, link: `/dashboard/chats?userId=${authUser.id}` });
    setEmergencies((prev) => prev.map((item) => item.id === data.id ? mapEmergencyRow(data) : item));
    return chat;
  }, [authUser?.id, createNotification, currentUser, getOrCreateChat, mapEmergencyRow]);

  const resolveEmergency = useCallback(async (emergencyId) => {
    const { data, error: emergencyError } = await supabase.from('emergency_posts').update({ status: 'resolved', is_resolved: true }).eq('id', emergencyId).select('*').single();
    if (emergencyError) throw emergencyError;
    setEmergencies((prev) => prev.map((item) => item.id === data.id ? mapEmergencyRow(data) : item));
    return data;
  }, [mapEmergencyRow]);

  const sendDirectMessage = useCallback(async (partnerId, text) => {
    if (!authUser?.id || !currentUser) throw new Error('You need to be signed in.');
    if (!text?.trim()) return null;
    const chat = await getOrCreateChat(partnerId);
    const { data, error: messageError } = await supabase.from('messages').insert({ sender_id: authUser.id, receiver_id: partnerId, message: text.trim() }).select('*').single();
    if (messageError) throw messageError;
    await createNotification({ user_id: partnerId, type: 'message', message: `${currentUser.name}: ${text.trim().slice(0, 60)}`, link: `/dashboard/chats?userId=${authUser.id}` });
    setMessages((prev) => [...prev, data]);
    return data;
  }, [authUser?.id, createNotification, currentUser, getOrCreateChat]);

  const generateReel = useCallback(async ({ prompt, style }) => {
    if (!session?.access_token) throw new Error('You need to be signed in.');
    const response = await fetch('/api/reels/generate', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ prompt, style }) });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload?.error || 'Failed to generate reel');
    if (payload?.reel) setReels((prev) => [payload.reel, ...prev.filter((item) => item.id !== payload.reel.id)]);
    return payload?.reel;
  }, [session?.access_token]);

  const updateReelCounter = useCallback(async (reelId, field, delta = 1) => {
    const existing = reels.find((item) => item.id === reelId);
    if (!existing) return;
    const nextValue = Math.max(0, Number(existing[field] || 0) + delta);
    setReels((prev) => prev.map((item) => item.id === reelId ? { ...item, [field]: nextValue } : item));
  }, [reels]);

  const likeReel = useCallback((reelId) => updateReelCounter(reelId, 'likes_count', 1), [updateReelCounter]);
  const commentOnReel = useCallback((reelId) => updateReelCounter(reelId, 'comments_count', 1), [updateReelCounter]);
  const shareReel = useCallback((reelId) => updateReelCounter(reelId, 'shares_count', 1), [updateReelCounter]);

  const signOut = useCallback(async () => {
    cleanupSubscriptions();
    await supabase.auth.signOut();
    await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
    setSession(null);
    setAuthUser(null);
    setCurrentUser(null);
    setReady(true);
    window.location.href = '/login';
  }, [cleanupSubscriptions]);

  const conversations = useMemo(() => buildConversations(connections, messages, profilesMap, authUser?.id, onlineUserIds), [authUser?.id, connections, messages, onlineUserIds, profilesMap]);
  const communities = useMemo(() => groupCommunities(users, authUser?.id), [authUser?.id, users]);
  const unreadNotificationsCount = useMemo(() => notifications.filter((item) => !item.is_read).length, [notifications]);
  const unreadMessagesCount = useMemo(() => conversations.reduce((total, chat) => total + chat.messages.filter((message) => message.sender === 'them' && !message.is_read).length, 0), [conversations]);

  const value = useMemo(() => ({ session, authUser, currentUser, users, skills, skillRequests: skills.filter((item) => item.skill_type === 'learn'), emergencies, notifications, walletTransactions, reels, chats: connections, messages, conversations, communities, onlineUserIds, unreadNotificationsCount, unreadMessagesCount, loading, ready, error, signOut, fetchCurrentProfile, fetchProfiles, updateCurrentProfile, uploadAvatar, createSkill, requestSkill, createEmergency, respondToEmergency, resolveEmergency, sendDirectMessage, markNotificationRead, markAllNotificationsRead, generateReel, likeReel, commentOnReel, shareReel, getOrCreateChat }), [authUser, commentOnReel, communities, connections, conversations, createEmergency, createSkill, currentUser, emergencies, error, fetchCurrentProfile, fetchProfiles, generateReel, getOrCreateChat, likeReel, loading, markAllNotificationsRead, markNotificationRead, messages, notifications, onlineUserIds, ready, reels, requestSkill, resolveEmergency, respondToEmergency, sendDirectMessage, session, shareReel, signOut, skills, unreadMessagesCount, unreadNotificationsCount, updateCurrentProfile, uploadAvatar, users, walletTransactions]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session || null);
      setAuthUser(data.session?.user || null);
      await bootstrap(data.session?.user || null);
    }).catch((sessionError) => {
      console.error('Supabase session bootstrap failed:', sessionError);
      if (mounted) {
        setError(sessionError.message || 'Failed to initialize app.');
        setReady(true);
        setLoading(false);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      setSession(nextSession || null);
      setAuthUser(nextSession?.user || null);
      if (event === 'TOKEN_REFRESHED' && lastBootstrappedUserRef.current === (nextSession?.user?.id || null)) {
        return;
      }
      await bootstrap(nextSession?.user || null);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
      cleanupSubscriptions();
    };
  }, [bootstrap, cleanupSubscriptions]);

  useEffect(() => {
    if (!authUser?.id) {
      cleanupSubscriptions();
      setOnlineUserIds([]);
      return;
    }

    cleanupSubscriptions();

    const profileChannel = supabase.channel(`profile:${authUser.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
      const row = payload.new || payload.old;
      if (!row?.id) return;
      const mapped = mapProfileRow(row, row.id === authUser.id ? authUser : null);
      setUsers((prev) => [mapped, ...prev.filter((item) => item.id !== mapped.id)]);
      if (row.id === authUser.id) setCurrentUser(mapped);
    }).subscribe();

    const skillsChannel = supabase.channel('skills:live').on('postgres_changes', { event: '*', schema: 'public', table: 'skill_posts' }, (payload) => {
      const row = payload.new || payload.old;
      if (!row?.id) return;
      setSkills((prev) => payload.eventType === 'DELETE' ? prev.filter((item) => item.id !== row.id) : [mapSkillRow(row), ...prev.filter((item) => item.id !== row.id)].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    }).subscribe();

    const emergenciesChannel = supabase.channel('emergencies:live').on('postgres_changes', { event: '*', schema: 'public', table: 'emergency_posts' }, (payload) => {
      const row = payload.new || payload.old;
      if (!row?.id) return;
      setEmergencies((prev) => payload.eventType === 'DELETE' ? prev.filter((item) => item.id !== row.id) : [mapEmergencyRow(row), ...prev.filter((item) => item.id !== row.id)].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    }).subscribe();

    const notificationsChannel = supabase.channel(`notifications:${authUser.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${authUser.id}` }, (payload) => {
      const row = payload.new || payload.old;
      if (!row?.id) return;
      setNotifications((prev) => payload.eventType === 'DELETE' ? prev.filter((item) => item.id !== row.id) : [mapNotification(row), ...prev.filter((item) => item.id !== row.id)].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
    }).subscribe();

    const connectionsChannel = supabase.channel(`connections:${authUser.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'connections' }, (payload) => {
      const row = payload.new || payload.old;
      if (!row?.id || (row.sender_id !== authUser.id && row.receiver_id !== authUser.id)) return;
      setConnections((prev) => payload.eventType === 'DELETE' ? prev.filter((item) => item.id !== row.id) : [row, ...prev.filter((item) => item.id !== row.id)]);
    }).subscribe();

    const messagesChannel = supabase.channel(`messages:${authUser.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
      const row = payload.new || payload.old;
      if (!row?.id || (row.sender_id !== authUser.id && row.receiver_id !== authUser.id)) return;
      setMessages((prev) => payload.eventType === 'DELETE' ? prev.filter((item) => item.id !== row.id) : [...prev.filter((item) => item.id !== row.id), row].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
    }).subscribe();

    const presenceChannel = supabase.channel('xchango:presence', { config: { presence: { key: authUser.id } } });
    presenceChannel.on('presence', { event: 'sync' }, () => {
      const state = presenceChannel.presenceState();
      setOnlineUserIds(Object.keys(state));
    }).subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceChannel.track({ user_id: authUser.id, online_at: new Date().toISOString() });
      }
    });

    subscriptionsRef.current = [profileChannel, skillsChannel, emergenciesChannel, notificationsChannel, connectionsChannel, messagesChannel, presenceChannel];
    return () => cleanupSubscriptions();
  }, [authUser, cleanupSubscriptions, mapEmergencyRow, mapSkillRow]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

export function useOptionalApp() {
  return useContext(AppContext);
}
