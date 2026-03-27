import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Report from '../../../models/Report';
import { getUserIdFromRequest } from '../../../lib/request';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const reporterId = getUserIdFromRequest(request);
    if (!reporterId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const { targetUserId, reason } = body;

    if (!targetUserId || !reason) {
      return NextResponse.json({ error: 'targetUserId and reason are required' }, { status: 400 });
    }

    if (targetUserId === reporterId) {
      return NextResponse.json({ error: 'Cannot report yourself' }, { status: 400 });
    }

    const report = await Report.create({
      reporterId,
      targetUserId,
      reason: String(reason).trim(),
    });

    return NextResponse.json({ success: true, report }, { status: 201 });
  } catch (error) {
    console.error('Report create error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

