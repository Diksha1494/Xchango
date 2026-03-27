import { NextResponse } from 'next/server';
import { getReferralRewardTokens } from '../../../lib/referral';
import { getSupabaseServerUserClient, getSupabaseUserFromCookieRequest } from '../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { user, token, error } = await getSupabaseUserFromCookieRequest(request);
    if (error || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const client = getSupabaseServerUserClient(token);
    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('referral_code, referrals_count')
      .eq('id', user.id)
      .single();

    if (profileError) {
      throw profileError;
    }

    return NextResponse.json({
      success: true,
      referralCode: profile?.referral_code || '',
      referralsCount: profile?.referrals_count || 0,
      referrals: [],
      rewardPerReferral: getReferralRewardTokens(),
    });
  } catch (error) {
    console.error('Referral get error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, token, error } = await getSupabaseUserFromCookieRequest(request);
    if (error || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { code } = await request.json();
    if (!code) {
      return NextResponse.json({ error: 'Referral code required' }, { status: 400 });
    }

    const client = getSupabaseServerUserClient(token);
    const reward = getReferralRewardTokens();

    const { data: self, error: selfError } = await client
      .from('profiles')
      .select('id, referred_by, tokens')
      .eq('id', user.id)
      .single();

    if (selfError) {
      throw selfError;
    }

    if (self?.referred_by) {
      return NextResponse.json({ error: 'Referral already applied' }, { status: 400 });
    }

    const { data: referrer, error: referrerError } = await client
      .from('profiles')
      .select('id, referral_code, tokens, referrals_count')
      .eq('referral_code', String(code).toUpperCase().trim())
      .maybeSingle();

    if (referrerError) {
      throw referrerError;
    }

    if (!referrer || referrer.id === user.id) {
      return NextResponse.json({ error: 'Invalid referral code' }, { status: 400 });
    }

    await Promise.all([
      client
        .from('profiles')
        .update({
          referred_by: referrer.id,
          tokens: (self.tokens || 0) + reward,
        })
        .eq('id', user.id),
      client
        .from('profiles')
        .update({
          tokens: (referrer.tokens || 0) + reward,
          referrals_count: (referrer.referrals_count || 0) + 1,
        })
        .eq('id', referrer.id),
      client.from('token_transactions').insert([
        { user_id: user.id, amount: reward, reason: 'Referral claim bonus' },
        { user_id: referrer.id, amount: reward, reason: 'Referral reward' },
      ]),
    ]);

    return NextResponse.json({ success: true, message: 'Referral applied successfully' });
  } catch (error) {
    console.error('Referral apply error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
