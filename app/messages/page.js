'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import MarketplaceShell from '../../components/MarketplaceShell';
import { getCurrentUser } from '../../lib/supabase/auth';
import { listChatRooms, createChatRoom } from '../../lib/supabase/messages';

export default function MessagesPage() {
  const [user, setUser] = useState(null);
  const [chatRooms, setChatRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [participantId, setParticipantId] = useState('');
  const router = useRouter();

  const loadChatRooms = async () => {
    try {
      const roomsData = await listChatRooms();
      setChatRooms(roomsData);
    } catch (error) {
      console.error('Messages page error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to load messages.' });
    }
  };

  useEffect(() => {
    async function initialize() {
      try {
        const sessionUser = await getCurrentUser();
        setUser(sessionUser);
        await loadChatRooms();
      } catch (error) {
        console.error('Messages page error:', error);
        setMessage({ type: 'error', text: error.message || 'Failed to load messages.' });
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  const handleCreateChat = async (e) => {
    e.preventDefault();
    if (!participantId.trim()) return;

    setCreating(true);
    setMessage(null);
    try {
      const room = await createChatRoom({ participantId: participantId.trim() });
      setParticipantId('');
      setShowCreateForm(false);
      await loadChatRooms();
      // Navigate to the new chat room
      router.push(`/chat/${room.id}`);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to create chat.' });
    } finally {
      setCreating(false);
    }
  };

  const handleOpenChat = (roomId) => {
    router.push(`/chat/${roomId}`);
  };

  const getOtherParticipant = (room) => {
    if (room.participant_1 === user?.id) {
      return room.participant2;
    }
    return room.participant1;
  };

  return (
    <MarketplaceShell
      title="Messages"
      subtitle="Chat with other students and collaborators"
      user={user}
    >
      {message ? (
        <div className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${
          message.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-red-200 bg-red-50 text-red-700'
        }`}>
          {message.text}
        </div>
      ) : null}

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Your Conversations</h2>
          <p className="text-sm text-gray-600 leading-relaxed">Connect and chat with fellow students</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {showCreateForm ? 'Cancel' : 'New Chat'}
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateChat} className="mb-8 rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Start New Conversation</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Participant User ID</label>
              <input
                type="text"
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="Enter user ID to chat with"
                required
              />
              <p className="mt-1 text-xs text-gray-500 leading-relaxed">Note: In a real app, you&apos;d search for users by name/email</p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Start Chat'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl bg-gray-200/70" />
      ) : chatRooms.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white/60 p-10 text-center text-sm text-gray-500 leading-relaxed">
          No conversations yet. Start a new chat to connect with others!
        </div>
      ) : (
        <div className="space-y-4">
          {chatRooms.map((room) => {
            const otherParticipant = getOtherParticipant(room);
            return (
              <div
                key={room.id}
                onClick={() => handleOpenChat(room.id)}
                className="cursor-pointer rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-4">
                  <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg font-medium">
                    {otherParticipant?.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {otherParticipant?.name || 'Unknown User'}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {otherParticipant?.college || 'College not specified'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      Last updated: {new Date(room.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-gray-400">
                    →
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </MarketplaceShell>
  );
}