import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Notification from '../../../../models/Notification';
import { getUserIdFromRequest } from '../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: params.id, userId },
      { $set: { read: true } },
      { new: true }
    );

    if (!notification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, notification });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

