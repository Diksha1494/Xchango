import { NextResponse } from 'next/server';
import { getSupabaseAdminClient, getSupabaseUserFromRequest } from '../../../../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function POST(request, { params }) {
  try {
    const { user, error: authError } = await getSupabaseUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: authError || 'Not authenticated' }, { status: 401 });
    }

    const emergencyId = params?.id;
    if (!emergencyId) {
      return NextResponse.json({ error: 'Invalid emergency id' }, { status: 400 });
    }

    const body = await request.json();
    const helperId = typeof body?.helperId === 'string' ? body.helperId : '';
    const sessionRef = typeof body?.sessionRef === 'string' ? body.sessionRef : null;

    if (!helperId) {
      return NextResponse.json({ error: 'helperId is required' }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();
    const { data: emergency, error: emergencyError } = await supabase
      .from('emergencies')
      .select('id, requester_id, status, chat_room_id')
      .eq('id', emergencyId)
      .maybeSingle();

    if (emergencyError || !emergency) {
      return NextResponse.json({ error: 'Emergency not found' }, { status: 404 });
    }

    if (emergency.requester_id !== user.id) {
      return NextResponse.json({ error: 'Only requester can select helper' }, { status: 403 });
    }

    if (emergency.status !== 'active') {
      return NextResponse.json({ error: 'Emergency is no longer active' }, { status: 409 });
    }

    const { data: selectedApplication, error: selectedError } = await supabase
      .from('emergency_applications')
      .update({ status: 'selected' })
      .eq('emergency_id', emergencyId)
      .eq('helper_id', helperId)
      .select('*')
      .maybeSingle();

    if (selectedError || !selectedApplication) {
      return NextResponse.json({ error: 'Application not found for helper' }, { status: 404 });
    }

    await supabase
      .from('emergency_applications')
      .update({ status: 'rejected' })
      .eq('emergency_id', emergencyId)
      .neq('helper_id', helperId);

    let room = null;
    if (emergency.chat_room_id) {
      const { data } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('id', emergency.chat_room_id)
        .maybeSingle();
      room = data;
    }

    if (!room) {
      const { data: insertedRoom, error: roomError } = await supabase
        .from('chat_rooms')
        .insert({
          emergency_id: emergencyId,
          session_ref: sessionRef,
          created_by: user.id,
          participant_1: user.id,
          participant_2: helperId,
        })
        .select('*')
        .single();

      if (roomError) {
        return NextResponse.json({ error: roomError.message }, { status: 400 });
      }
      room = insertedRoom;
    }

    const { data: updatedEmergency, error: updateError } = await supabase
      .from('emergencies')
      .update({
        status: 'in_progress',
        selected_helper_id: helperId,
        chat_room_id: room.id,
      })
      .eq('id', emergencyId)
      .select('*')
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    return NextResponse.json({
      emergency: updatedEmergency,
      chatRoom: room,
      application: selectedApplication,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
