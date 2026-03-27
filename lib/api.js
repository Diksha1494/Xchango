// Temporary Fake API Service (NO SUPABASE)

// MOCK DATA: Chats
let dummyChats = [
  {
    userId: '1',
    name: 'Rahul',
    avatar: 'https://i.pravatar.cc/150?u=rahul',
    messages: [
      { id: 'm1', text: 'Hey!', sender: 'them', time: '10:00' },
      { id: 'm2', text: 'Hi 👋', sender: 'me', time: '10:01' }
    ]
  },
  {
    userId: '2',
    name: 'Diksha',
    avatar: 'https://i.pravatar.cc/150?u=diksha',
    messages: [
      { id: 'm3', text: 'Did you finish the assignment?', sender: 'them', time: '09:12' }
    ]
  }
];

// MOCK DATA: Reels
let dummyReels = [
  {
    id: 1,
    title: 'Binary Search in 30 sec 🤯 #compsci',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    likes: 120,
    comments: 45,
    shares: 12,
    user: 'Diksha'
  },
  {
    id: 2,
    title: 'POV: Finding the missing semicolon 💀',
    video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    likes: 890,
    comments: 112,
    shares: 44,
    user: 'Rahul'
  }
];

// --- CHAT APIs ---
export const fetchChats = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...dummyChats]), 300);
  });
};

export const sendMessage = async (userId, text) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const chatIndex = dummyChats.findIndex(c => c.userId === userId);
      if (chatIndex > -1) {
        const newMessage = {
          id: Date.now().toString(),
          text,
          sender: 'me',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        dummyChats[chatIndex].messages.push(newMessage);
        resolve(newMessage);
      }
    }, 200);
  });
};

export const simulateReply = async (userId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const chatIndex = dummyChats.findIndex(c => c.userId === userId);
      if (chatIndex > -1) {
        const replyMessage = {
          id: Date.now().toString(),
          text: 'Haha totally get it 💯',
          sender: 'them',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        dummyChats[chatIndex].messages.push(replyMessage);
        resolve(replyMessage);
      }
    }, 1500);
  });
};

// --- REELS APIs ---
export const fetchReels = async () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...dummyReels]), 400);
  });
};

export const generateReel = async (topic, style) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newReel = {
        id: Date.now(),
        title: `${topic} (${style} style) ✨`,
        video: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        likes: 0,
        comments: 0,
        shares: 0,
        user: 'Me'
      };
      dummyReels.unshift(newReel);
      resolve(newReel);
    }, 2000); // simulate 2s generation time
  });
};
