const CHAT_ROOMS = [
  {
    id: 'room-1',
    participant_1: 'user-1',
    participant_2: 'user-2',
    participant1: { id: 'user-1', name: 'Aarav Mehta', college: 'State University' },
    participant2: { id: 'user-2', name: 'Sarah Kim', college: 'State University' },
    updated_at: '2026-03-28T10:23:00Z',
  },
  {
    id: 'room-2',
    participant_1: 'user-3',
    participant_2: 'user-1',
    participant1: { id: 'user-3', name: 'Alex Johnson', college: 'Tech Institute' },
    participant2: { id: 'user-1', name: 'Aarav Mehta', college: 'State University' },
    updated_at: '2026-03-27T18:40:00Z',
  },
];

export async function listChatRooms() {
  return CHAT_ROOMS;
}

export async function createChatRoom({ participantId }) {
  const room = {
    id: `room-${Date.now()}`,
    participant_1: 'user-1',
    participant_2: participantId,
    participant1: { id: 'user-1', name: 'Aarav Mehta', college: 'State University' },
    participant2: { id: participantId, name: `User ${participantId}`, college: 'Campus Community' },
    updated_at: new Date().toISOString(),
  };
  CHAT_ROOMS.unshift(room);
  return room;
}
