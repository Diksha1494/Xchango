import { NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '../../../../lib/supabaseServer';
import { getSupabaseUserFromCookieRequest } from '../../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const admin = getSupabaseAdminClient();
    const { data, error } = await admin
      .from('skills')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    const { data: profile } = await admin.from('profiles').select('*').eq('id', data.posted_by).maybeSingle();
    const enriched = { ...data, posted_by_profile: profile || { id: data.posted_by, name: 'User' } };

    return NextResponse.json({ success: true, skill: enriched });
  } catch (error) {
    console.error('Get skill error:', error);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { user } = await getSupabaseUserFromCookieRequest(request);
    const admin = getSupabaseAdminClient();
    
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const skillId = params.id;
    if (!skillId) {
      return NextResponse.json({ error: 'Invalid skill id' }, { status: 400 });
    }

    const { data: skill, error: skillError } = await admin
      .from('skills')
      .select('*')
      .eq('id', skillId)
      .single();

    if (skillError || !skill) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    const { data: skillProfile } = await admin.from('profiles').select('*').eq('id', skill.posted_by).maybeSingle();

    if (skill.posted_by === user.id) {
      return NextResponse.json({ error: 'You cannot request your own skill' }, { status: 400 });
    }

    const { data: existingRequest } = await admin
      .from('skill_requests')
      .select('id')
      .eq('skill_id', skillId)
      .eq('requester_id', user.id)
      .in('status', ['pending', 'accepted'])
      .maybeSingle();

    if (existingRequest) {
      return NextResponse.json({ error: 'You already have an active request for this skill' }, { status: 400 });
    }

    const { data: profile } = await admin
      .from('profiles')
      .select('tokens')
      .eq('id', user.id)
      .single();

    const cost = skill.token_cost || 10;

    if (!profile || profile.tokens < cost) {
      return NextResponse.json({ error: 'Insufficient tokens' }, { status: 400 });
    }

    const { data: updatedProfile, error: updateError } = await admin
      .from('profiles')
      .update({ tokens: profile.tokens - cost })
      .eq('id', user.id)
      .select('tokens')
      .single();

    if (updateError) {
      return NextResponse.json({ error: 'Failed to process token transaction' }, { status: 500 });
    }

    const { data: requestRecord, error: reqError } = await admin
      .from('skill_requests')
      .insert({
        skill_id: skill.id,
        requester_id: user.id,
        teacher_id: skill.posted_by,
        status: 'pending'
      }).select().single();

    if (reqError) {
      return NextResponse.json({ error: reqError.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: 'Skill request sent successfully. Waiting for acceptance.',
      skillRequestId: requestRecord.id,
      learnerTokens: updatedProfile.tokens,
      teacherContact: {
        name: skillProfile?.name || 'Teacher',
        email: skillProfile?.email
      }
    });
  } catch (error) {
    console.error('Request skill error:', error);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { user } = await getSupabaseUserFromCookieRequest(request);
    const admin = getSupabaseAdminClient();
    
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const skillId = params.id;
    if (!skillId) {
      return NextResponse.json({ error: 'Invalid skill id' }, { status: 400 });
    }

    const { data: skill, error: skillError } = await admin
      .from('skills')
      .select('posted_by')
      .eq('id', skillId)
      .single();

    if (skillError || !skill) {
      return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    if (skill.posted_by !== user.id) {
      return NextResponse.json({ error: 'Not authorized to delete this skill' }, { status: 403 });
    }

    await admin.from('skills').delete().eq('id', skillId);

    return NextResponse.json({ success: true, message: 'Skill deleted successfully' });
  } catch (error) {
    console.error('Delete skill error:', error);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}

