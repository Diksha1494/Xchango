import { supabase } from '../supabaseClient';

/**
 * Send a message to another user
 */
export async function sendMessage(senderId, receiverId, content) {
  const { data, error } = await supabase
    .from('messages')
    .insert([{ 
      sender_id: senderId, 
      receiver_id: receiverId, 
      content,
      created_at: new Date().toISOString()
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch chat history between two users
 */
export async function getChatHistory(userId1, userId2) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(`and(sender_id.eq.${userId1},receiver_id.eq.${userId2}),and(sender_id.eq.${userId2},receiver_id.eq.${userId1})`)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * Mark all messages from a user as read
 */
export async function markMessagesAsRead(senderId, receiverId) {
  const { error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('sender_id', senderId)
    .eq('receiver_id', receiverId)
    .eq('is_read', false);

  if (error) throw error;
}
