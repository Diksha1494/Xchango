import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import User from '../../../../models/User';
import Report from '../../../../models/Report';
import { getUserIdFromRequest } from '../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const adminId = getUserIdFromRequest(request);
    if (!adminId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const admin = await User.findById(adminId).select('role');
    if (admin?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { reportId, targetUserId, action, adminNotes = '' } = body;

    if (reportId) {
      await Report.findByIdAndUpdate(reportId, {
        status: action === 'ban' ? 'actioned' : action === 'dismiss' ? 'dismissed' : 'reviewed',
        adminNotes,
      });
    }

    if (targetUserId && action === 'ban') {
      await User.findByIdAndUpdate(targetUserId, { banned: true });
    }

    if (targetUserId && action === 'unban') {
      await User.findByIdAndUpdate(targetUserId, { banned: false });
    }

    return NextResponse.json({ success: true, message: 'Moderation updated' });
  } catch (error) {
    console.error('Moderation error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

