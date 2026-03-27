import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/db';
import User from '../../../../../models/User';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  try {
    await dbConnect();

    const user = await User.findOne({ publicProfileSlug: params.slug, banned: { $ne: true } })
      .select('name college profilePicture profession workingAt experience skillsOffered skillsWanted rating level reputationScore trustIndex verifiedCollege premiumBadge createdAt');

    if (!user) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error('Public profile error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

