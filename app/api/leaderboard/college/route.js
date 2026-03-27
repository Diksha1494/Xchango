import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import User from '../../../../models/User';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const college = searchParams.get('college');

    const query = {};
    if (college) {
      query.college = { $regex: college, $options: 'i' };
    }

    const users = await User.find(query)
      .select('name college xp level reputationScore trustIndex verifiedCollege premiumBadge xpoints')
      .sort({ reputationScore: -1, xp: -1, xpoints: -1 })
      .limit(100);

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error('College leaderboard error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

