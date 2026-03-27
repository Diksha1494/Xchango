import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/db';
import Session from '../../../../../models/Session';
import User from '../../../../../models/User';
import { getUserIdFromRequest } from '../../../../../lib/request';
import { normalizeText } from '../../../../../lib/xconnect';
import { deriveSkillProofBadges } from '../../../../../lib/reputation';

export const dynamic = 'force-dynamic';

function isParticipant(session, userId) {
  return String(session.requesterId?._id || session.requesterId) === String(userId) || String(session.providerId?._id || session.providerId) === String(userId);
}

export async function GET(request, { params }) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (!params.id) {
      return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
    }

    const session = await Session.findById(params.id)
      .populate('requesterId', 'name rating profilePicture location tokens')
      .populate('providerId', 'name rating profilePicture location tokens')
      .lean();

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (!isParticipant(session, userId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ success: true, session });
  } catch (error) {
    console.error('Get session detail error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    if (!params.id) {
      return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
    }

    const body = await request.json();
    const action = normalizeText(body?.action);

    const session = await Session.findById(params.id);
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (!isParticipant(session, userId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (action === 'accept') {
      if (String(session.providerId) !== String(userId)) {
        return NextResponse.json({ error: 'Only provider can accept' }, { status: 403 });
      }
      if (session.status !== 'requested') {
        return NextResponse.json({ error: 'Session is not in requested state' }, { status: 409 });
      }
      session.status = 'accepted';
      await session.save();
      return NextResponse.json({ success: true, session });
    }

    if (action === 'start') {
      if (!['accepted', 'requested'].includes(session.status)) {
        return NextResponse.json({ error: 'Session cannot be started in current state' }, { status: 409 });
      }
      session.status = 'active';
      if (!session.start) {
        session.start = new Date();
      }
      if (!session.startTime) {
        session.startTime = session.start;
      }
      await session.save();
      return NextResponse.json({ success: true, session });
    }

    if (action === 'end') {
      if (['completed', 'cancelled'].includes(session.status)) {
        return NextResponse.json({ error: 'Session already ended' }, { status: 409 });
      }

      session.status = 'completed';
      if (!session.start) {
        session.start = new Date();
      }
      if (!session.startTime) {
        session.startTime = session.start;
      }
      session.end = new Date();
      session.endTime = session.end;
      await session.save();
      return NextResponse.json({ success: true, session });
    }

    if (action === 'cancel') {
      if (['completed', 'cancelled'].includes(session.status)) {
        return NextResponse.json({ error: 'Session already ended' }, { status: 409 });
      }
      session.status = 'cancelled';
      session.end = new Date();
      session.endTime = session.end;
      await session.save();
      return NextResponse.json({ success: true, session });
    }

    if (action === 'rate') {
      const rating = Number(body?.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 });
      }

      if (session.status !== 'completed') {
        return NextResponse.json({ error: 'You can rate only after session is completed' }, { status: 409 });
      }

      const isRequester = String(session.requesterId) === String(userId);
      const targetUserId = isRequester ? session.providerId : session.requesterId;
      const alreadyRated = isRequester ? session.rating?.requesterToProvider : session.rating?.providerToRequester;

      if (Number.isFinite(alreadyRated)) {
        return NextResponse.json({ error: 'You already submitted rating for this session' }, { status: 409 });
      }

      const recentSessions = await Session.find({
        $or: [{ requesterId: userId }, { providerId: userId }],
        status: 'completed',
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      })
        .select('rating requesterId providerId')
        .lean();

      const recentGivenRatings = recentSessions
        .map((row) => {
          const userIsRequester = String(row.requesterId) === String(userId);
          return userIsRequester ? row.rating?.requesterToProvider : row.rating?.providerToRequester;
        })
        .filter((value) => Number.isFinite(value));

      const extremeCount = recentGivenRatings.filter((value) => value <= 1 || value >= 5).length;
      const extremeRatio = recentGivenRatings.length ? extremeCount / recentGivenRatings.length : 0;
      const shouldFlagRater = recentGivenRatings.length >= 8 && extremeRatio >= 0.9;

      if (isRequester) {
        session.rating.requesterToProvider = rating;
      } else {
        session.rating.providerToRequester = rating;
      }

      await session.save();

      const target = await User.findById(targetUserId).select('rating completedSessions verifiedCollege');
      if (target) {
        const previousCompleted = target.completedSessions || 0;
        const previousRating = target.rating || 0;
        const nextCompleted = previousCompleted + 1;
        const nextRating = (previousRating * previousCompleted + rating) / nextCompleted;
        target.completedSessions = nextCompleted;
        target.rating = Number(nextRating.toFixed(2));
        target.skillProofBadges = deriveSkillProofBadges({
          rating: target.rating,
          completedSessions: target.completedSessions,
          verifiedCollege: target.verifiedCollege,
        });
        await target.save();
      }

      if (shouldFlagRater) {
        await User.findByIdAndUpdate(userId, {
          $inc: { 'moderationFlags.ratingAbuseSignals': 1 },
          $set: { 'moderationFlags.lastFlaggedAt': new Date() },
        });
      }

      return NextResponse.json({ success: true, session });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error) {
    console.error('Patch session error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
