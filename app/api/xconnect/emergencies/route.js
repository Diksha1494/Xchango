import { NextResponse } from 'next/server';
import { getSupabaseAdminClient, getSupabaseUserFromRequest } from '../../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { user, error: authError } = await getSupabaseUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: authError || 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const supabase = getSupabaseAdminClient();
    let query = supabase
      .from('emergencies')
      .select('*')
      .or(`requester_id.eq.${user.id},selected_helper_id.eq.${user.id},status.eq.active`)
      .order('created_at', { ascending: false })
      .limit(100);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ emergencies: data || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, error: authError } = await getSupabaseUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: authError || 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : null;
    const urgency = typeof body?.urgency === 'string' ? body.urgency.trim().toLowerCase() : 'high';
    const location = typeof body?.location === 'string' ? body.location.trim() : null;
    const mode = body?.mode === 'video' ? 'video' : 'audio';

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from('emergencies')
      .insert({
        requester_id: user.id,
        title,
        description,
        status: 'active',
        urgency,
        location,
        mode,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ emergency: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
