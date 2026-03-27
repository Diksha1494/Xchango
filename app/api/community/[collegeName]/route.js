import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Community from '../../../../models/Community';
import {
  COMMUNITY_THRESHOLD,
  getStudentCountByCollege,
  normalizeCollegeName,
} from '../../../../lib/community';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    await dbConnect();

    const collegeName = normalizeCollegeName(
      decodeURIComponent(params.collegeName || '')
    );

    if (!collegeName) {
      return NextResponse.json(
        { error: 'Invalid college name' },
        { status: 400 }
      );
    }

    const studentCount = await getStudentCountByCollege(collegeName);
    const community = await Community.findOne({ collegeName }).select(
      'name collegeName totalMembers createdAt'
    );

    return NextResponse.json({
      success: true,
      collegeName,
      unlocked: studentCount >= COMMUNITY_THRESHOLD,
      threshold: COMMUNITY_THRESHOLD,
      studentCount,
      community,
    });
  } catch (error) {
    console.error('Get community details error:', error);
    return NextResponse.json(
      { error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

