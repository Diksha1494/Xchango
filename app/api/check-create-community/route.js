import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import User from '../../../models/User';
import { verifyToken } from '../../../lib/auth';
import {
  checkCreateAndAssignCommunity,
  normalizeCollegeName,
} from '../../../lib/community';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const user = await User.findById(decoded.userId).select(
      'college collegeName role'
    );

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const collegeName = normalizeCollegeName(user.collegeName || user.college);
    if (!collegeName) {
      return NextResponse.json(
        { error: 'User college not found' },
        { status: 400 }
      );
    }

    const result = await checkCreateAndAssignCommunity({
      userId: user._id,
      collegeName,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('Check/create community error:', error);
    return NextResponse.json(
      { error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

