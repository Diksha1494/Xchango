import { NextResponse } from 'next/server';
import { getSupabaseAdminClient, getSupabaseUserFromRequest } from '../../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { user, error: authError } = await getSupabaseUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: authError || 'Not authenticated' }, { status: 401 });
    }

    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from('chat_rooms')
      .select('*')
      .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
      .order('updated_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ rooms: data || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
