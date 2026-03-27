import { supabase } from '../supabaseClient';

/**
 * Ensures a profile exists for the user using upsert.
 */
export async function createProfileIfNotExists(user) {
  if (!user) return null;
  
  console.log('--- Ensuring profile exists for user ---', user.id);
  
  // Perform an upsert that ignores duplicates. 
  // This avoids race conditions (400 errors) and doesn't overwrite existing profile data (like custom names).
  const { error: upsertError } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
    }, { onConflict: 'id', ignoreDuplicates: true });

  if (upsertError) {
    console.error('Error auto-creating profile via upsert:', upsertError);
  }

  // After ensuring it exists, fetch it cleanly.
  const { data: profile, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (fetchError) {
    console.error('Error fetching profile after upsert:', fetchError);
    return null;
  }

  return profile;
}

/**
 * Fetch a user's profile from the DB safely.
 */
export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('fetchProfile Error:', error);
    throw error;
  }
  return data;
}

const ALLOWED_PROFILE_FIELDS = [
  'name', 'bio', 'college', 'avatar_url', 'cv_link', 
  'profession', 'skills_offered', 'skills_wanted', 'working_at'
];

/**
 * Ensure no undefined, nulls, or empty strings break the DB query.
 * Clean data dynamically mapping strict Supabase Schema fields.
 */
export function cleanData(data) {
  const cleaned = {};
  for (const [key, value] of Object.entries(data)) {
    if (ALLOWED_PROFILE_FIELDS.includes(key) && value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

/**
 * Update a user's profile in the DB safely.
 */
export async function updateProfile(userId, profileData) {
  const safeData = cleanData(profileData);
  console.log("--- Updating profile payload before DB ---", safeData);

  const { data, error } = await supabase
    .from('profiles')
    .update(safeData)
    .eq('id', userId)
    .select()
    .maybeSingle();

  if (error) {
    const errMsg = error.message || error.details || '';
    
    // Explicit Database Schema tracing
    if (error.code === '42501' || errMsg.toLowerCase().includes('rls')) {
      console.error('Check RLS policy:', errMsg);
      throw new Error(`Database update rejected. Check RLS policy.`);
    } else if (errMsg.toLowerCase().includes('column') || error.code?.startsWith('42703')) {
      const match = errMsg.match(/'(\w+)' column/) || errMsg.match(/column [""]?([\w]+)[""]?/);
      const colName = match ? match[1] : 'unknown';
      console.error(`Column error — raw message: "${errMsg}"`);
      console.error(`Parsed column: '${colName}'. Payload keys sent:`, Object.keys(safeData));
      throw new Error(`Column '${colName}' not found. Remove this field from frontend or add it in DB. Raw: ${errMsg}`);
    }
    throw error;
  }
  return data;
}

/**
 * Upload an avatar image to Supabase Storage and return the public URL.
 */
export async function uploadAvatar(userId, file) {
  if (!file) throw new Error('No file provided');

  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}-${Date.now()}.${fileExt}`;

  console.log('--- Uploading file to avatars bucket ---', fileName);
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, { upsert: true });

  if (uploadError) {
    console.error('Avatar Upload Error:', uploadError.message || uploadError);
    if (String(uploadError.message).toLowerCase().includes('bucket not found') || uploadError.statusCode === '404') {
      console.error("Bucket 'avatars' not found. Create it in Supabase Storage.");
      throw new Error("Bucket 'avatars' not found. Create it in Supabase Storage.");
    }
    throw new Error('Avatar upload failed. Check RLS policies.');
  }

  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);

  return publicUrl;
}

/**
 * Upload a user's Resume/CV to Storage (resumes bucket).
 */
export async function uploadCV(userId, file) {
  if (!file) throw new Error('No file provided');
  
  const fileExt = file.name.split('.').pop();
  const filePath = `${userId}-${Date.now()}-cv.${fileExt}`;
  
  console.log('--- Uploading CV ---', { userId, fileName: filePath });

  const { error: uploadError } = await supabase.storage
    .from('resumes')
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    console.error('CV Upload Error:', uploadError.message || uploadError);
    const errMsg = String(uploadError.message).toLowerCase();
    
    if (errMsg.includes('bucket not found') || errMsg.includes('does not exist') || uploadError.statusCode === '404') {
      console.error("Bucket 'resumes' not found. Create it in Supabase Storage.");
      throw new Error("Bucket 'resumes' not found. Create it in Supabase Storage.");
    } else if (errMsg.includes('rls') || uploadError.statusCode === '42501') {
      console.error("Check RLS policy");
      throw new Error("Storage insertion rejected. Check RLS policy on resumes bucket.");
    }
    throw new Error(`Upload Failed: ${uploadError.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from('resumes')
    .getPublicUrl(filePath);

  return publicUrl;
}
