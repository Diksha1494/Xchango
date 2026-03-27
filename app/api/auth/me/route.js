import { NextResponse } from 'next/server';
import { normalizeCollegeName } from '../../../../lib/community';
import { getSupabaseAdminClient } from '../../../../lib/supabaseServer';
import {
  buildAppUser,
  ensureExtendedProfile,
  formatSupabaseCompatError,
  getSupabaseUserFromCookieRequest,
  sanitizeProfileUpdates,
  slugifyProfile,
} from '../../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

function isRlsInsertError(error) {
  const message = String(error?.message || '');
  return error?.code === '42501' || /row-level security policy/i.test(message);
}

async function ensureProfileWithAdminFallback(user) {
  const admin = getSupabaseAdminClient();
  const derivedName = user.user_metadata?.name || user.user_metadata?.full_name || user.email || 'User';

  const { data, error } = await admin
    .from('profiles')
    .upsert(
      {
        id: user.id,
        name: derivedName,
        email: user.email || '',
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.profilePicture || '',
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function GET(request) {
  try {
    const { user, token, error } = await getSupabaseUserFromCookieRequest(request);

    if (error || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    let profile;
    try {
      profile = await ensureExtendedProfile(user, {}, token);
    } catch (profileError) {
      if (!isRlsInsertError(profileError)) {
        throw profileError;
      }
      profile = await ensureProfileWithAdminFallback(user);
    }

    return NextResponse.json({ user: buildAppUser(user, profile) });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json({ error: formatSupabaseCompatError(error) }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { user, token, error } = await getSupabaseUserFromCookieRequest(request);

    if (error || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const updates = sanitizeProfileUpdates(body);

    if (!updates.name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const admin = getSupabaseAdminClient();
    const publicProfileSlug = slugifyProfile(`${updates.name}-${user.id.slice(0, 8)}`);

    const { data: updatedProfile, error: profileError } = await admin
      .from('profiles')
      .update({
        name: updates.name,
        avatar_url: updates.avatar_url || user.user_metadata?.avatar_url || '',
        email: user.email || '',
      })
      .eq('id', user.id)
      .select('id, name, email, avatar_url')
      .single();

    if (profileError) {
      throw profileError;
    }

    let updatedAuthUser = user;
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data: updatedAuth, error: authError } = await admin.auth.admin.updateUserById(user.id, {
        user_metadata: {
          ...user.user_metadata,
          name: updates.name,
          full_name: updates.name,
          college: normalizeCollegeName(user.user_metadata?.college || ''),
          profilePicture: updates.avatar_url || user.user_metadata?.profilePicture || user.user_metadata?.avatar_url || '',
          avatar_url: updates.avatar_url || user.user_metadata?.avatar_url || '',
          publicProfileSlug,
        },
      });

      if (authError || !updatedAuth?.user) {
        throw authError || new Error('Failed to update auth profile');
      }
      updatedAuthUser = updatedAuth.user;
    }

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: buildAppUser(updatedAuthUser, updatedProfile),
    });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: formatSupabaseCompatError(error) }, { status: 500 });
  }
}
