import { NextResponse } from 'next/server';
import {
  getSupabaseAdminClient,
  getSupabaseUserFromRequest,
  isRoomParticipant,
} from '../../../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { user, error: authError } = await getSupabaseUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: authError || 'Not authenticated' }, { status: 401 });
    }

    const roomId = params?.roomId;
    if (!roomId) {
      return NextResponse.json({ error: 'Invalid room id' }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const allowed = await isRoomParticipant(supabase, roomId, user.id);
    if (!allowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('chat_rooms')
      .select('*')
      .eq('id', roomId)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ room: data });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
