import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Community from '../../../models/Community';
import {
  COMMUNITY_THRESHOLD,
  getStudentCountByCollege,
  normalizeCollegeName,
} from '../../../lib/community';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const collegeNameQuery = searchParams.get('collegeName');

    if (collegeNameQuery) {
      const collegeName = normalizeCollegeName(collegeNameQuery);
      const community = await Community.findOne({ collegeName }).select(
        'name collegeName totalMembers createdAt'
      );
      const studentCount = await getStudentCountByCollege(collegeName);

      return NextResponse.json({
        success: true,
        unlocked: studentCount >= COMMUNITY_THRESHOLD,
        threshold: COMMUNITY_THRESHOLD,
        studentCount,
        community,
      });
    }

    const communities = await Community.find({})
      .select('name collegeName totalMembers createdAt')
      .sort({ totalMembers: -1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: communities.length,
      communities,
    });
  } catch (error) {
    console.error('Get community error:', error);
    return NextResponse.json(
      { error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

