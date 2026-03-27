import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Session from '../../../../models/Session';
import User from '../../../../models/User';
import { getUserIdFromRequest } from '../../../../lib/request';
import { normalizeText, parseDuration } from '../../../../lib/xconnect';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = normalizeText(searchParams.get('status'));

    const query = {
      $or: [{ requesterId: userId }, { providerId: userId }],
    };

    if (status) {
      query.status = status;
    }

    const sessions = await Session.find(query)
      .populate('requesterId', 'name rating profilePicture')
      .populate('providerId', 'name rating profilePicture')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, sessions });
  } catch (error) {
    console.error('Get XConnect sessions error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const providerId = normalizeText(body?.providerId);
    const skill = normalizeText(body?.skill);
    const description = normalizeText(body?.description);
    const mode = body?.mode === 'audio' ? 'audio' : 'video';
    const rawSessionType = normalizeText(body?.sessionType);
    const sessionType =
      rawSessionType === 'emergency' ? 'emergency' : rawSessionType === 'live_class' ? 'live_class' : 'skill';
    const type = sessionType === 'emergency' ? 'emergency' : 'skill';
    const duration = parseDuration(body?.duration);

    if (!providerId || !skill) {
      return NextResponse.json({ error: 'Provider and skill are required' }, { status: 400 });
    }

    if (providerId === userId) {
      return NextResponse.json({ error: 'You cannot request your own session' }, { status: 400 });
    }

    const [requester, provider] = await Promise.all([
      User.findById(userId).select('_id'),
      User.findById(providerId).select('_id isAvailable'),
    ]);

    if (!requester || !provider) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (provider.isAvailable === false) {
      return NextResponse.json({ error: 'Provider is not available' }, { status: 409 });
    }

    const session = await Session.create({
      requesterId: userId,
      providerId,
      skill,
      description,
      duration,
      mode,
      type,
      sessionType,
      status: 'requested',
    });

    const populated = await Session.findById(session._id)
      .populate('requesterId', 'name rating profilePicture')
      .populate('providerId', 'name rating profilePicture')
      .lean();

    return NextResponse.json(
      {
        success: true,
        message: 'Session request sent',
        session: populated,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create XConnect session error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
