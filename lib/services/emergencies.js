import { supabase } from '../supabaseClient';

/**
 * Create a new emergency post
 */
export async function createEmergencyPost(postData) {
  // postData should contain: user_id, title, description, urgency_level (low/medium/high/critical), location
  const { data, error } = await supabase
    .from('emergency_posts')
    .insert([{ ...postData, created_at: new Date().toISOString() }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch all active emergency posts
 */
export async function getEmergencyPosts(status = 'active') {
  const { data, error } = await supabase
    .from('emergency_posts')
    .select(`
      id, title, description, urgency_level, location, created_at, status,
      profiles (id, name, avatar_url, phone_number)
    `)
    .eq('status', status)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Mark an emergency post as resolved
 */
export async function resolveEmergencyPost(postId) {
  const { data, error } = await supabase
    .from('emergency_posts')
    .update({ status: 'resolved', updated_at: new Date().toISOString() })
    .eq('id', postId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
