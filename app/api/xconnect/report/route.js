import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Session from '../../../../models/Session';
import Report from '../../../../models/Report';
import { getUserIdFromRequest } from '../../../../lib/request';
import { normalizeText } from '../../../../lib/xconnect';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const reporterId = getUserIdFromRequest(request);
    if (!reporterId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const sessionId = normalizeText(body?.sessionId);
    const reason = normalizeText(body?.reason);

    if (!sessionId) {
      return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
    }

    if (!reason) {
      return NextResponse.json({ error: 'Reason is required' }, { status: 400 });
    }

    const session = await Session.findById(sessionId).select('requesterId providerId');
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const isRequester = String(session.requesterId) === String(reporterId);
    const isProvider = String(session.providerId) === String(reporterId);
    if (!isRequester && !isProvider) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const targetUserId = isRequester ? session.providerId : session.requesterId;
    const report = await Report.create({
      reporterId,
      targetUserId,
      reason: `[XConnect:${sessionId}] ${reason}`,
      status: 'open',
    });

    return NextResponse.json({ success: true, reportId: report._id }, { status: 201 });
  } catch (error) {
    console.error('Create XConnect report error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
