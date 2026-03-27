import { supabase } from '../supabaseClient';

/**
 * Send a connection request
 */
export async function sendConnectionRequest(requesterId, receiverId) {
  const { data, error } = await supabase
    .from('connections')
    .insert([{ 
      requester_id: requesterId, 
      receiver_id: receiverId, 
      status: 'pending',
      created_at: new Date().toISOString()
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Accept or reject a connection request
 */
export async function updateConnectionStatus(connectionId, status) {
  // status: 'accepted' or 'rejected'
  const { data, error } = await supabase
    .from('connections')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', connectionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch a user's connections (accepted)
 */
export async function getConnections(userId) {
  const { data, error } = await supabase
    .from('connections')
    .select(`
      id, status, created_at,
      profiles!connections_requester_id_fkey(id, name, avatar_url),
      profiles!connections_receiver_id_fkey(id, name, avatar_url)
    `)
    .or(`requester_id.eq.${userId},receiver_id.eq.${userId}`)
    .eq('status', 'accepted');

  if (error) throw error;
  return data;
}

/**
 * Fetch connection requests received by a user
 */
export async function getIncomingRequests(userId) {
  const { data, error } = await supabase
    .from('connections')
    .select(`
      id, created_at,
      profiles!connections_requester_id_fkey(id, name, avatar_url)
    `)
    .eq('receiver_id', userId)
    .eq('status', 'pending');

  if (error) throw error;
  return data;
}
