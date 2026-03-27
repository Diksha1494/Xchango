import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/db';
import Emergency from '../../../../../models/Emergency';
import Session from '../../../../../models/Session';
import { getUserIdFromRequest } from '../../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const helperId = getUserIdFromRequest(request);
    if (!helperId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const emergencyId = body?.emergencyId;
    const mode = body?.mode === 'video' ? 'video' : 'audio';

    if (!emergencyId) {
      return NextResponse.json({ error: 'Invalid emergency id' }, { status: 400 });
    }

    const emergency = await Emergency.findOneAndUpdate(
      {
        _id: emergencyId,
        isXConnect: true,
        connectStatus: 'pending',
        responderId: null,
      },
      {
        $set: {
          responderId: helperId,
          helpedBy: helperId,
          connectStatus: 'accepted',
          acceptedAt: new Date(),
          status: 'In Progress',
        },
      },
      { new: true }
    );

    if (!emergency) {
      throw new Error('ALREADY_TAKEN');
    }

    const acceptedSession = await Session.create({
      requesterId: emergency.userId || emergency.postedBy,
      providerId: helperId,
      skill: emergency.type || 'Emergency support',
      description: emergency.description || '',
      duration: 20,
      type: 'emergency',
      sessionType: 'emergency',
      mode,
      status: 'accepted',
      emergencyId: emergency._id,
    });

    emergency.sessionId = acceptedSession._id;
    await emergency.save();

    return NextResponse.json({
      success: true,
      sessionId: String(acceptedSession._id),
      session: acceptedSession,
    });
  } catch (error) {
    if (error?.message === 'ALREADY_TAKEN') {
      return NextResponse.json({ error: 'Emergency already accepted by another helper' }, { status: 409 });
    }

    console.error('Accept emergency error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
