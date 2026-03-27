'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';

const MockDataContext = createContext(null);

const INITIAL_USER = {
  id: 'user-1',
  name: 'Aarav Mehta',
  email: 'aarav@xchango.dev',
  username: 'aaravmehta',
  college: 'State University',
  profilePicture: 'https://i.pravatar.cc/150?img=12',
  avatar_url: 'https://i.pravatar.cc/150?img=12',
  bio: 'Frontend-focused builder helping peers with UI, product thinking, and rapid prototypes.',
  profession: 'Computer Science Student',
  working_at: 'XCHANGO Labs',
  skills_offered: ['React', 'UI Design', 'Public Speaking'],
  skills_wanted: ['System Design', 'Data Science'],
  tokens: 135,
  trust_score: 92,
  rating: 4.8,
  plan: 'free',
  cv_link: '',
};

const INITIAL_USERS = [
  INITIAL_USER,
  { id: 'user-2', name: 'Sarah Kim', username: 'sarahkim', college: 'State University', avatar_url: 'https://i.pravatar.cc/150?img=23' },
  { id: 'user-3', name: 'Alex Johnson', username: 'alexjohnson', college: 'Tech Institute', avatar_url: 'https://i.pravatar.cc/150?img=32' },
  { id: 'user-4', name: 'Diana Prince', username: 'dianaprince', college: 'Ivy College', avatar_url: 'https://i.pravatar.cc/150?img=44' },
];

const INITIAL_SKILLS = [
  {
    id: 'skill-1',
    user_id: 'user-2',
    title: 'React UI Architecture',
    description: 'Learn how to structure a modern React UI with reusable components and clean state flow.',
    category: 'Programming',
    level: 'Intermediate',
    mode: 'Online',
    availability: 'Weekdays 7-9 PM',
    tokens_offered: 20,
    status: 'open',
    posted_by_profile: INITIAL_USERS[1],
  },
  {
    id: 'skill-2',
    user_id: 'user-3',
    title: 'Pitch Deck Design',
    description: 'Create startup decks that look polished, persuasive, and investor-ready.',
    category: 'Design',
    level: 'Beginner',
    mode: 'Both',
    availability: 'Weekends',
    tokens_offered: 15,
    status: 'open',
    posted_by_profile: INITIAL_USERS[2],
  },
  {
    id: 'skill-3',
    user_id: 'user-1',
    title: 'Public Speaking for Demo Days',
    description: 'Build confidence, pacing, and storytelling for your next presentation.',
    category: 'Business',
    level: 'Beginner',
    mode: 'Offline',
    availability: 'Friday afternoons',
    tokens_offered: 10,
    status: 'open',
    posted_by_profile: INITIAL_USER,
  },
];

const INITIAL_EMERGENCIES = [
  {
    id: 'em-1',
    user_id: 'user-2',
    title: 'Need help polishing a hackathon pitch tonight',
    description: 'Looking for someone to review flow, timing, and visuals before our final round.',
    category: 'Business',
    urgency_level: 'High',
    location: 'Online',
    mode: 'video',
    deadline: '2026-03-29T20:00:00.000Z',
    status: 'pending',
    requester: INITIAL_USERS[1],
    helper: null,
  },
  {
    id: 'em-2',
    user_id: 'user-4',
    title: 'Last-minute DSA doubt before assessment',
    description: 'Need a quick walkthrough of binary search edge cases.',
    category: 'Programming',
    urgency_level: 'Medium',
    location: 'Library Block B',
    mode: 'offline',
    deadline: '2026-03-29T11:30:00.000Z',
    status: 'accepted',
    requester: INITIAL_USERS[3],
    helper: INITIAL_USER,
  },
];

const INITIAL_TRANSACTIONS = [
  { id: 'tx-1', type: 'Credit', amount: 50, description: 'Welcome bonus', date: '2026-03-20T12:00:00Z' },
  { id: 'tx-2', type: 'Debit', amount: 20, description: 'Connected for React UI Architecture', date: '2026-03-24T09:30:00Z' },
  { id: 'tx-3', type: 'Credit', amount: 35, description: 'Helped with demo day prep', date: '2026-03-26T15:15:00Z' },
];

const INITIAL_COMMUNITIES = [
  { id: 'comm-1', college: 'State University', membersCount: 128, createdAt: '2026-01-10T00:00:00Z', isNew: true },
  { id: 'comm-2', college: 'Tech Institute', membersCount: 86, createdAt: '2026-02-03T00:00:00Z' },
];

const INITIAL_NOTIFICATIONS = [
  { id: 'notif-1', type: 'message', message: 'Sarah sent you a new message about React UI Architecture.', link: '/dashboard/chats?userId=user-2', is_read: false, created_at: '2026-03-28T08:10:00Z' },
  { id: 'notif-2', type: 'skill_accepted', message: 'Your public speaking session was bookmarked by Diana.', link: '/dashboard/browse', is_read: false, created_at: '2026-03-28T07:25:00Z' },
  { id: 'notif-3', type: 'emergency_response', message: 'Emergency request in DSA was accepted and moved to chat.', link: '/dashboard/emergency', is_read: true, created_at: '2026-03-27T18:40:00Z' },
];

const INITIAL_CONVERSATIONS = [
  {
    userId: 'user-2',
    name: 'Sarah Kim',
    avatar: 'https://i.pravatar.cc/150?img=23',
    college: 'State University',
    isOnline: true,
    messages: [
      { id: 'msg-1', text: 'Can you review my React dashboard flow?', sender: 'them', time: '10:20 AM', created_at: '2026-03-28T10:20:00Z', is_read: false },
      { id: 'msg-2', text: 'Absolutely, send it over.', sender: 'me', time: '10:23 AM', created_at: '2026-03-28T10:23:00Z', is_read: true },
    ],
  },
  {
    userId: 'user-4',
    name: 'Diana Prince',
    avatar: 'https://i.pravatar.cc/150?img=44',
    college: 'Ivy College',
    isOnline: false,
    messages: [
      { id: 'msg-3', text: 'Thanks for helping with the DSA doubt!', sender: 'them', time: 'Yesterday', created_at: '2026-03-27T18:40:00Z', is_read: true },
    ],
  },
];

const INITIAL_REELS = [
  {
    id: 'reel-1',
    user_id: 'user-1',
    prompt: 'Explain binary search visually',
    caption: 'Binary search, but actually easy to follow.',
    video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    likes_count: 42,
    comments_count: 8,
    shares_count: 5,
    author: INITIAL_USER,
  },
  {
    id: 'reel-2',
    user_id: 'user-2',
    prompt: 'CSS grid in 30 seconds',
    caption: 'Grid fundamentals for your next dashboard layout.',
    video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    likes_count: 67,
    comments_count: 11,
    shares_count: 9,
    author: INITIAL_USERS[1],
  },
];

export function useMockData() {
  return useContext(MockDataContext);
}

export function MockDataProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(INITIAL_USER);
  const [users] = useState(INITIAL_USERS);
  const [skills, setSkills] = useState(INITIAL_SKILLS);
  const [emergencies, setEmergencies] = useState(INITIAL_EMERGENCIES);
  const [walletTransactions, setWalletTransactions] = useState(INITIAL_TRANSACTIONS);
  const [communities] = useState(INITIAL_COMMUNITIES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [skillRequests, setSkillRequests] = useState([]);

  const addSkill = async (skill) => {
    const nextSkill = {
      id: `skill-${Date.now()}`,
      user_id: currentUser.id,
      title: skill.title,
      description: skill.description,
      category: skill.category || 'Other',
      level: skill.level || 'Beginner',
      mode: skill.mode || 'Online',
      availability: skill.availability || 'Flexible',
      tokens_offered: Number(skill.tokens_offered || skill.token_cost || skill.xpointsRequired || 10),
      status: 'open',
      posted_by_profile: currentUser,
    };
    setSkills((prev) => [nextSkill, ...prev]);
    return nextSkill;
  };

  const createSkill = addSkill;

  const requestSkill = async (skillOrId) => {
    const skill = typeof skillOrId === 'string' ? skills.find((item) => item.id === skillOrId) : skillOrId;
    if (!skill) throw new Error('Skill not found');

    const cost = Number(skill.tokens_offered || 10);
    if (currentUser.tokens < cost) {
      throw new Error('Insufficient tokens');
    }

    setCurrentUser((prev) => ({ ...prev, tokens: prev.tokens - cost }));
    setWalletTransactions((prev) => [
      { id: `tx-${Date.now()}`, type: 'Debit', amount: cost, description: `Connected for ${skill.title}`, date: new Date().toISOString() },
      ...prev,
    ]);
    setSkillRequests((prev) => [...prev, { id: `sr-${Date.now()}`, skillId: skill.id, requesterId: currentUser.id, status: 'pending' }]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'skill_accepted',
        message: `You connected with ${skill.posted_by_profile?.name || 'a mentor'} for "${skill.title}".`,
        link: `/dashboard/chats?userId=${skill.user_id}`,
        is_read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);

    const starter = {
      id: `msg-${Date.now()}`,
      text: `Hi! I’d like to connect about "${skill.title}".`,
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      created_at: new Date().toISOString(),
      is_read: true,
    };

    setConversations((prev) => {
      const existing = prev.find((item) => item.userId === skill.user_id);
      if (existing) {
        return prev.map((item) => (item.userId === skill.user_id ? { ...item, messages: [...item.messages, starter], isOnline: true } : item));
      }
      return [
        {
          userId: skill.user_id,
          name: skill.posted_by_profile?.name || 'User',
          avatar: skill.posted_by_profile?.avatar_url || skill.posted_by_profile?.profilePicture || '',
          college: skill.posted_by_profile?.college || '',
          isOnline: true,
          messages: [starter],
        },
        ...prev,
      ];
    });

    return { success: true, learnerTokens: currentUser.tokens - cost, teacherContact: { name: skill.posted_by_profile?.name || 'User', id: skill.user_id }, userId: skill.user_id, name: skill.posted_by_profile?.name || 'User' };
  };

  const addEmergency = async (emergency) => {
    const nextEmergency = {
      id: `em-${Date.now()}`,
      user_id: currentUser.id,
      title: emergency.title,
      description: emergency.description,
      category: emergency.category || 'Academic',
      urgency_level: emergency.urgency_level || emergency.urgency || 'High',
      location: emergency.location || 'Online',
      mode: emergency.mode || 'audio',
      deadline: emergency.deadline || null,
      status: 'pending',
      requester: currentUser,
      helper: null,
    };
    setEmergencies((prev) => [nextEmergency, ...prev]);
    return nextEmergency;
  };

  const createEmergency = addEmergency;

  const applyToEmergency = (emergencyId) => {
    setEmergencies((prev) =>
      prev.map((item) =>
        item.id === emergencyId
          ? {
              ...item,
              helper: currentUser,
              helper_id: currentUser.id,
              status: 'accepted',
            }
          : item
      )
    );
  };

  const respondToEmergency = async (emergency) => {
    applyToEmergency(emergency.id);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'emergency_response',
        message: `You responded to "${emergency.title}" and moved it into chat.`,
        link: `/dashboard/chats?userId=${emergency.user_id}`,
        is_read: false,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
    return { ...emergency, helper: currentUser, helper_id: currentUser.id, status: 'accepted' };
  };

  const resolveEmergency = async (emergencyId) => {
    setEmergencies((prev) => prev.map((item) => (item.id === emergencyId ? { ...item, status: 'resolved' } : item)));
  };

  const sendDirectMessage = async (partnerId, text) => {
    if (!text?.trim()) return null;

    const message = {
      id: `msg-${Date.now()}`,
      text: text.trim(),
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      created_at: new Date().toISOString(),
      is_read: true,
    };

    setConversations((prev) => {
      const existing = prev.find((item) => item.userId === partnerId);
      if (existing) {
        return prev.map((item) => (item.userId === partnerId ? { ...item, messages: [...item.messages, message] } : item));
      }

      const partner = users.find((item) => item.id === partnerId);
      return [
        {
          userId: partnerId,
          name: partner?.name || 'User',
          avatar: partner?.avatar_url || '',
          college: partner?.college || '',
          isOnline: true,
          messages: [message],
        },
        ...prev,
      ];
    });

    return message;
  };

  const markNotificationRead = async (notificationId) => {
    setNotifications((prev) => prev.map((item) => (item.id === notificationId ? { ...item, is_read: true } : item)));
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
  };

  const signOut = async () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  };

  const updateCurrentProfile = async (updates) => {
    const nextProfile = { ...currentUser, ...updates };
    setCurrentUser(nextProfile);
    return nextProfile;
  };

  const generateReel = async ({ prompt, style }) => {
    const reel = {
      id: `reel-${Date.now()}`,
      user_id: currentUser.id,
      prompt,
      caption: `${prompt} (${style} style)`,
      video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
      likes_count: 0,
      comments_count: 0,
      shares_count: 0,
      author: currentUser,
    };
    setReels((prev) => [reel, ...prev]);
    return reel;
  };

  const unreadNotificationsCount = notifications.filter((item) => !item.is_read).length;
  const unreadMessagesCount = conversations.reduce((count, item) => count + item.messages.filter((message) => message.sender === 'them' && !message.is_read).length, 0);

  const value = useMemo(
    () => ({
      ready: true,
      loading: false,
      session: null,
      authUser: currentUser,
      currentUser,
      profile: currentUser,
      setCurrentUser,
      users,
      communities,
      skills,
      emergencies,
      notifications,
      walletTransactions,
      reels,
      conversations,
      onlineUserIds: conversations.filter((item) => item.isOnline).map((item) => item.userId),
      unreadNotificationsCount,
      unreadMessagesCount,
      skillRequests,
      addSkill,
      createSkill,
      requestSkill,
      addEmergency,
      createEmergency,
      applyToEmergency,
      respondToEmergency,
      resolveEmergency,
      sendDirectMessage,
      markNotificationRead,
      markAllNotificationsRead,
      signOut,
      updateCurrentProfile,
      generateReel,
      refreshAll: async () => {},
    }),
    [communities, conversations, currentUser, emergencies, notifications, reels, skillRequests, skills, unreadMessagesCount, unreadNotificationsCount, users, walletTransactions]
  );

  return <MockDataContext.Provider value={value}>{children}</MockDataContext.Provider>;
}
