import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Review from '../../../models/Review';
import SkillRequest from '../../../models/SkillRequest';
import User from '../../../models/User';
import { getUserIdFromRequest } from '../../../lib/request';
import { deriveSkillProofBadges } from '../../../lib/reputation';

export const dynamic = 'force-dynamic';

async function updateUserRating(userId) {
  const reviews = await Review.find({ toUser: userId }).select('rating');
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const avg = reviews.length ? total / reviews.length : 0;
  await User.findByIdAndUpdate(userId, { rating: avg });
  return avg;
}

export async function POST(request) {
  try {
    await dbConnect();

    const fromUser = getUserIdFromRequest(request);
    if (!fromUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const { toUser, rating, comment, skillRequestId } = body;

    if (!toUser || Number(rating) < 1 || Number(rating) > 5) {
      return NextResponse.json({ error: 'Invalid review payload' }, { status: 400 });
    }

    if (toUser === fromUser) {
      return NextResponse.json({ error: 'You cannot review yourself' }, { status: 400 });
    }

    if (skillRequestId) {
      const requestDoc = await SkillRequest.findById(skillRequestId).select('status requesterId teacherId');
      if (!requestDoc || requestDoc.status !== 'Completed') {
        return NextResponse.json({ error: 'Review allowed only after completed session' }, { status: 400 });
      }

      const participants = [requestDoc.requesterId.toString(), requestDoc.teacherId.toString()];
      if (!participants.includes(fromUser) || !participants.includes(toUser)) {
        return NextResponse.json({ error: 'Review not allowed for this session' }, { status: 403 });
      }
    } else {
      const recentPairReviews = await Review.countDocuments({
        fromUser,
        toUser,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      });

      if (recentPairReviews >= 2) {
        return NextResponse.json(
          { error: 'Too many reviews for the same user in a short period' },
          { status: 429 }
        );
      }
    }

    const recentRatings = await Review.find({
      fromUser,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    })
      .select('rating')
      .lean();

    const extremeRatings = recentRatings.filter((item) => item.rating <= 1 || item.rating >= 5).length;
    const shouldFlagRater = recentRatings.length >= 8 && extremeRatings / recentRatings.length >= 0.9;

    const review = await Review.create({
      fromUser,
      toUser,
      rating: Number(rating),
      comment: typeof comment === 'string' ? comment.trim() : '',
      skillRequestId: skillRequestId || null,
    });

    const averageRating = await updateUserRating(toUser);
    const ratedUser = await User.findById(toUser).select('rating completedSessions verifiedCollege');
    if (ratedUser) {
      ratedUser.skillProofBadges = deriveSkillProofBadges({
        rating: ratedUser.rating,
        completedSessions: ratedUser.completedSessions,
        verifiedCollege: ratedUser.verifiedCollege,
      });
      await ratedUser.save();
    }

    if (shouldFlagRater) {
      await User.findByIdAndUpdate(fromUser, {
        $inc: { 'moderationFlags.ratingAbuseSignals': 1 },
        $set: { 'moderationFlags.lastFlaggedAt': new Date() },
      });
    }

    return NextResponse.json({
      success: true,
      review,
      averageRating,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json({ error: 'Review already submitted for this session' }, { status: 400 });
    }

    console.error('Create review error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

