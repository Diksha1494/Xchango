import { NextResponse } from 'next/server';
import { APP_ENV } from '../../../lib/env';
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
      .select('plan, premium_badge')
      .eq('id', user.id)
      .single();

    if (profileError) {
      throw profileError;
    }

    return NextResponse.json({
      success: true,
      plan: profile?.plan || 'free',
      premiumBadge: Boolean(profile?.premium_badge),
      subscription: profile?.plan === 'premium' ? { plan: 'premium', status: 'active' } : null,
      plans: {
        free: {
          weeklyTokens: 5,
          emergencyLimit: 3,
        },
        premium: {
          monthlyPrice: APP_ENV.premiumMonthlyPrice,
          benefits: ['Unlimited requests', 'Emergency auto-boost', 'Priority visibility', 'Advanced matching'],
        },
      },
    });
  } catch (error) {
    console.error('Subscription get error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, token, error } = await getSupabaseUserFromCookieRequest(request);
    if (error || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const { plan = 'premium', provider = 'stripe' } = body;

    if (plan !== 'premium') {
      return NextResponse.json({ error: 'Only premium upgrade supported' }, { status: 400 });
    }

    const client = getSupabaseServerUserClient(token);
    const { error: updateError } = await client
      .from('profiles')
      .update({ plan: 'premium', premium_badge: true })
      .eq('id', user.id);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({
      success: true,
      message: 'Premium activated',
      subscription: { plan: 'premium', status: 'active' },
      checkout: { provider, status: 'placeholder_complete' },
    });
  } catch (error) {
    console.error('Subscription create error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
