const GROUPS = [
  {
    id: 'group-1',
    owner_id: 'user-2',
    name: 'Frontend Builders Circle',
    description: 'UI reviews, component critique, and weekly mini build sessions.',
    members: [{ user_id: 'user-1' }, { user_id: 'user-2' }],
    updated_at: '2026-03-28T10:00:00Z',
  },
  {
    id: 'group-2',
    owner_id: 'user-3',
    name: 'Interview Prep Crew',
    description: 'Mock interviews and problem solving with peers.',
    members: [{ user_id: 'user-3' }],
    updated_at: '2026-03-27T12:00:00Z',
  },
];

let memberships = new Set(['group-1']);

export async function listGroups() {
  return GROUPS;
}

export async function createGroup(payload) {
  GROUPS.unshift({
    id: `group-${Date.now()}`,
    owner_id: 'user-1',
    name: payload.name,
    description: payload.description,
    members: [{ user_id: 'user-1' }],
    updated_at: new Date().toISOString(),
  });
}

export async function joinGroup(groupId) {
  memberships.add(groupId);
}

export async function leaveGroup(groupId) {
  memberships.delete(groupId);
}

export async function listMembershipGroupIds() {
  return [...memberships];
}
