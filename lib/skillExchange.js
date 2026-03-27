import { getSupabaseServerUserClient, getSupabaseUserFromCookieRequest } from './supabaseAuthCompat';

export async function getAuthenticatedSupabaseContext(request) {
  const auth = await getSupabaseUserFromCookieRequest(request);
  if (auth.error || !auth.user || !auth.token) {
    return { ...auth, client: null, profile: null };
  }

  const client = getSupabaseServerUserClient(auth.token);
  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('*')
    .eq('id', auth.user.id)
    .single();

  if (profileError) {
    return { ...auth, client, profile: null, error: profileError.message };
  }

  return { ...auth, client, profile };
}

export function formatSkill(skill) {
  return {
    _id: skill.id,
    id: skill.id,
    title: skill.title,
    category: skill.category,
    description: skill.description,
    level: skill.level,
    mode: skill.mode,
    availability: skill.availability,
    xpointsRequired: skill.token_cost,
    tokenCost: skill.token_cost,
    status: skill.status,
    createdAt: skill.created_at,
    postedBy: {
      _id: skill.profile?.id || skill.posted_by,
      id: skill.profile?.id || skill.posted_by,
      name: skill.profile?.name || skill.profile?.full_name || 'User',
      college: skill.profile?.college || '',
      rating: Number(skill.profile?.rating || 0),
      profilePicture: skill.profile?.profile_picture || '',
    },
  };
}

export function formatSkillRequest(item) {
  return {
    _id: item.id,
    id: item.id,
    status: item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : 'Pending',
    createdAt: item.created_at,
    completedAt: item.completed_at,
    conversationId: item.room_id,
    roomId: item.room_id,
    skillId: item.skill
      ? {
          _id: item.skill.id,
          id: item.skill.id,
          title: item.skill.title,
          category: item.skill.category,
        }
      : null,
    requesterId: item.requester
      ? {
          _id: item.requester.id,
          id: item.requester.id,
          name: item.requester.name || 'Requester',
          profilePicture: item.requester.profile_picture || '',
          rating: Number(item.requester.rating || 0),
          level: item.requester.level || 1,
          profession: item.requester.profession || '',
          experienceLevel: item.requester.experience || '',
        }
      : null,
    teacherId: item.teacher
      ? {
          _id: item.teacher.id,
          id: item.teacher.id,
          name: item.teacher.name || 'Teacher',
          profilePicture: item.teacher.profile_picture || '',
          rating: Number(item.teacher.rating || 0),
          level: item.teacher.level || 1,
          profession: item.teacher.profession || '',
          experienceLevel: item.teacher.experience || '',
        }
      : null,
    message: item.skill?.description || '',
    proposal: item.skill?.description || '',
  };
}
