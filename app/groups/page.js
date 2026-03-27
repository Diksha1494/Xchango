'use client';

import { useEffect, useState } from 'react';
import MarketplaceShell from '../../components/MarketplaceShell';
import { getCurrentUser } from '../../lib/supabase/auth';
import {
  listGroups,
  createGroup,
  joinGroup,
  leaveGroup,
  listMembershipGroupIds,
} from '../../lib/supabase/groups';

export default function GroupsPage() {
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(null);
  const [message, setMessage] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '' });
  const [memberships, setMemberships] = useState(new Set());

  const loadGroups = async () => {
    try {
      const groupsData = await listGroups();
      setGroups(groupsData);
    } catch (error) {
      console.error('Groups page error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to load groups.' });
    }
  };

  const loadMemberships = async () => {
    try {
      const membershipIds = await listMembershipGroupIds();
      setMemberships(new Set(membershipIds));
    } catch (error) {
      console.error('Failed to load memberships:', error);
    }
  };

  useEffect(() => {
    async function initialize() {
      try {
        const sessionUser = await getCurrentUser();
        setUser(sessionUser);
        await Promise.all([loadGroups(), loadMemberships()]);
      } catch (error) {
        console.error('Groups page error:', error);
        setMessage({ type: 'error', text: error.message || 'Failed to load groups.' });
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroup.name.trim()) return;

    setCreating(true);
    setMessage(null);
    try {
      await createGroup(newGroup);
      setNewGroup({ name: '', description: '' });
      setShowCreateForm(false);
      await loadGroups();
      setMessage({ type: 'success', text: 'Group created successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to create group.' });
    } finally {
      setCreating(false);
    }
  };

  const handleJoinGroup = async (groupId) => {
    setJoining(groupId);
    setMessage(null);
    try {
      await joinGroup(groupId);
      await Promise.all([loadGroups(), loadMemberships()]);
      setMessage({ type: 'success', text: 'Joined group successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to join group.' });
    } finally {
      setJoining(null);
    }
  };

  const handleLeaveGroup = async (groupId) => {
    setJoining(groupId);
    setMessage(null);
    try {
      await leaveGroup(groupId);
      await Promise.all([loadGroups(), loadMemberships()]);
      setMessage({ type: 'success', text: 'Left group successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to leave group.' });
    } finally {
      setJoining(null);
    }
  };



  const isMember = (groupId) => {
    return memberships.has(groupId);
  };

  return (
    <MarketplaceShell
      title="Groups"
      subtitle="Create and join study groups with fellow students"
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
          <h2 className="text-xl font-semibold text-gray-900">Study Groups</h2>
          <p className="text-sm text-gray-600 leading-relaxed">Connect with students from your college</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {showCreateForm ? 'Cancel' : 'Create Group'}
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreateGroup} className="mb-8 rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Create New Group</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Group Name</label>
              <input
                type="text"
                value={newGroup.name}
                onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                placeholder="Enter group name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                value={newGroup.description}
                onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                rows={3}
                placeholder="Describe your group"
              />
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
                {creating ? 'Creating...' : 'Create Group'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl bg-gray-200/70" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.id} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{group.description}</p>
                <p className="mt-2 text-xs text-gray-500 leading-relaxed">
                  Created by {group.owner_id === user?.id ? 'you' : 'another user'} • {group.members?.length || 0} members
                </p>
              </div>
              <div className="flex space-x-2">
                {isMember(group.id) ? (
                  <button
                    onClick={() => handleLeaveGroup(group.id)}
                    disabled={joining === group.id}
                    className="w-full rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {joining === group.id ? 'Leaving...' : 'Leave'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleJoinGroup(group.id)}
                    disabled={joining === group.id}
                    className="w-full rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {joining === group.id ? 'Joining...' : 'Join Group'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </MarketplaceShell>
  );
}
