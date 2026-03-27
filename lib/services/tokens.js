import { supabase } from '../supabaseClient';
import { updateProfile, getProfile } from './profiles';

/**
 * Transfer tokens between users internally
 * Note: A full implementation should ideally use a Postgres database function (RPC)
 * to ensure atomicity, but doing it in the client for simplicity here.
 */
export async function transferTokens(senderId, receiverId, amount, description) {
  
  // 1. Check sender balance
  const senderProfile = await getProfile(senderId);
  if (senderProfile.tokens_balance < amount) {
    throw new Error('Insufficient tokens');
  }

  // 2. Insert transaction record
  const { data: transaction, error: txError } = await supabase
    .from('token_transactions')
    .insert([{
      sender_id: senderId,
      receiver_id: receiverId,
      amount,
      description,
      type: 'transfer',
      created_at: new Date().toISOString()
    }])
    .select()
    .single();

  if (txError) throw txError;

  // 3. Update balances (ideally via RPC to avoid race conditions)
  const receiverProfile = await getProfile(receiverId);

  await updateProfile(senderId, { tokens_balance: senderProfile.tokens_balance - amount });
  await updateProfile(receiverId, { tokens_balance: receiverProfile.tokens_balance + amount });

  return transaction;
}

/**
 * Get a user's token transaction history
 */
export async function getTransactionHistory(userId) {
  const { data, error } = await supabase
    .from('token_transactions')
    .select(`
      id, amount, description, type, created_at,
      sender:profiles!token_transactions_sender_id_fkey(id, name, avatar_url),
      receiver:profiles!token_transactions_receiver_id_fkey(id, name, avatar_url)
    `)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Award tokens to a user (e.g. system reward)
 */
export async function awardTokens(userId, amount, description) {
  const userProfile = await getProfile(userId);

  const { data: transaction, error: txError } = await supabase
    .from('token_transactions')
    .insert([{
      receiver_id: userId,
      amount,
      description,
      type: 'reward',
      created_at: new Date().toISOString()
    }])
    .select()
    .single();

  if (txError) throw txError;

  await updateProfile(userId, { tokens_balance: userProfile.tokens_balance + amount });

  return transaction;
}
