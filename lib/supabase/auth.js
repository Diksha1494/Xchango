const MOCK_USER = {
  id: 'user-1',
  name: 'Aarav Mehta',
  email: 'aarav@xchango.dev',
  tokens: 135,
};

export async function getCurrentUser() {
  return MOCK_USER;
}
