import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Review from '../../../../models/Review';

export const dynamic = 'force-dynamic';

export async function GET(_request, { params }) {
  try {
    await dbConnect();

    const reviews = await Review.find({ toUser: params.userId })
      .populate('fromUser', 'name profilePicture')
      .sort({ createdAt: -1 })
      .limit(20);

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    const average = reviews.length ? total / reviews.length : 0;

    return NextResponse.json({
      success: true,
      average,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

