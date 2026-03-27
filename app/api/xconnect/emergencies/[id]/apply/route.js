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

    const supabase = getSupabaseAdminClient();
    const { data: emergency, error: emergencyError } = await supabase
      .from('emergencies')
      .select('id, requester_id, status')
      .eq('id', emergencyId)
      .maybeSingle();

    if (emergencyError || !emergency) {
      return NextResponse.json({ error: 'Emergency not found' }, { status: 404 });
    }

    if (emergency.requester_id === user.id) {
      return NextResponse.json({ error: 'You cannot apply to your own emergency' }, { status: 400 });
    }

    if (emergency.status !== 'active') {
      return NextResponse.json({ error: 'Emergency is no longer active' }, { status: 409 });
    }

    const { data, error } = await supabase
      .from('emergency_applications')
      .upsert(
        {
          emergency_id: emergencyId,
          helper_id: user.id,
          status: 'pending',
        },
        { onConflict: 'emergency_id,helper_id' }
      )
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ application: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
