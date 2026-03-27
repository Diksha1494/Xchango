import { NextResponse } from 'next/server';
import { getSupabaseAdminClient, getSupabaseUserFromRequest } from '../../../../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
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
      .select('id, requester_id, selected_helper_id')
      .eq('id', emergencyId)
      .maybeSingle();

    if (emergencyError || !emergency) {
      return NextResponse.json({ error: 'Emergency not found' }, { status: 404 });
    }

    const isRequester = emergency.requester_id === user.id;
    const isSelectedHelper = emergency.selected_helper_id === user.id;
    if (!isRequester && !isSelectedHelper) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('emergency_applications')
      .select('*')
      .eq('emergency_id', emergencyId)
      .order('created_at', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ applications: data || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
