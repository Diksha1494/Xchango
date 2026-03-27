import { NextResponse } from 'next/server';
import {
  getSupabaseAdminClient,
  getSupabaseUserFromRequest,
  isRoomParticipant,
} from '../../../../../../lib/supabaseServer';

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
      .from('messages')
      .select('id, room_id, sender_id, content, created_at')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(300);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ messages: data || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { user, error: authError } = await getSupabaseUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: authError || 'Not authenticated' }, { status: 401 });
    }

    const roomId = params?.roomId;
    if (!roomId) {
      return NextResponse.json({ error: 'Invalid room id' }, { status: 400 });
    }

    const body = await request.json();
    const content = typeof body?.content === 'string' ? body.content.trim() : '';

    if (!content) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const allowed = await isRoomParticipant(supabase, roomId, user.id);
    if (!allowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('messages')
      .insert({
        room_id: roomId,
        sender_id: user.id,
        content,
      })
      .select('id, room_id, sender_id, content, created_at')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ message: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
