import { supabase } from '../supabaseClient';

/**
 * Create a new skill post
 */
export async function createSkillPost(postData) {
  // postData should contain: user_id, title, description, type (teach/learn), tokens_offered
  const { data, error } = await supabase
    .from('skill_posts')
    .insert([{ ...postData, created_at: new Date().toISOString() }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch skill posts, optionally filtered by type ('teach' or 'learn')
 */
export async function getSkillPosts(type = null) {
  let query = supabase
    .from('skill_posts')
    .select(`
      id, title, description, type, tokens_offered, created_at, status,
      profiles (id, name, avatar_url)
    `)
    .order('created_at', { ascending: false });

  if (type) {
    query = query.eq('type', type);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/**
 * Update a skill post status (e.g., open -> closed)
 */
export async function updateSkillPostStatus(postId, status) {
  const { data, error } = await supabase
    .from('skill_posts')
    .update({ status })
    .eq('id', postId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
