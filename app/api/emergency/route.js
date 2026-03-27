import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '../../../lib/supabaseServer';
import { getSupabaseUserFromCookieRequest } from '../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

async function getFallbackUserId(admin) {
  const { data } = await admin.from('profiles').select('id').limit(1).maybeSingle();
  return data?.id || null;
}

// ==============================
// GET - Get all emergency requests
// ==============================
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'active';
    const admin = getSupabaseAdminClient();

    const { data, error } = await admin.from('emergencies')
      .select('*')
      .eq('status', status)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get emergencies err:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const idsToFetch = [...new Set([
      ...(data || []).map(e => e.requester_id).filter(Boolean),
      ...(data || []).map(e => e.selected_helper_id).filter(Boolean)
    ])];

    let profilesMap = {};
    if (idsToFetch.length > 0) {
      const { data: profiles } = await admin.from('profiles').select('*').in('id', idsToFetch);
      (profiles || []).forEach(p => { profilesMap[p.id] = p; });
    }

    const enriched = (data || []).map(emergency => ({
      ...emergency,
      requester: profilesMap[emergency.requester_id] || { id: emergency.requester_id, name: 'User' },
      selected_helper: profilesMap[emergency.selected_helper_id] || null
    }));

    return NextResponse.json({ success: true, count: enriched.length, emergencies: enriched });
  } catch (error) {
    console.error('Get emergencies exception:', error);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}

// ==============================
// POST - Create emergency request
// ==============================
export async function POST(request) {
  try {
    const { user } = await getSupabaseUserFromCookieRequest(request);
    const admin = getSupabaseAdminClient();
    
    let userId = user?.id;
    if (!userId) {
      userId = await getFallbackUserId(admin);
    }
    
    if (!userId) {
      return NextResponse.json({ error: "No user found in system to attach to emergency." }, { status: 400 });
    }

    const body = await request.json();
    console.log('[API/emergency] Incoming request body:', body);

    const { title, description, urgency, deadline, category, location, mode } = body;

    if (!title || !description || !urgency || !deadline || !category) {
      return NextResponse.json({ error: 'Please provide all required fields' }, { status: 400 });
    }

    const payload = {
      requester_id: userId,
      title,
      description,
      urgency: String(urgency || 'High').toLowerCase(),
      status: 'active',
      location: location || '',
      mode: mode || 'audio',
    };

    const { data, error } = await admin.from('emergencies').insert(payload).select('*').single();

    if (error) {
      console.error('Create emergency err:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let requester = { id: userId, name: 'User' };
    const { data: profile } = await admin.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (profile) requester = profile;

    const enrichedData = { ...data, requester };

    return NextResponse.json({ success: true, message: 'Emergency request posted successfully', emergency: enrichedData }, { status: 201 });
  } catch (error) {
    console.error('Create emergency exception:', error);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}

