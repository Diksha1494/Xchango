import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/db';
import Community from '../../../../../models/Community';
import {
  COMMUNITY_THRESHOLD,
  getStudentCountByCollege,
  normalizeCollegeName,
} from '../../../../../lib/community';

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
    const unlocked = studentCount >= COMMUNITY_THRESHOLD;

    const community = await Community.findOne({ collegeName }).populate(
      'members',
      'name email collegeName college createdAt'
    );

    if (!community) {
      return NextResponse.json({
        success: true,
        collegeName,
        unlocked,
        threshold: COMMUNITY_THRESHOLD,
        studentCount,
        totalMembers: 0,
        members: [],
      });
    }

    return NextResponse.json({
      success: true,
      collegeName,
      unlocked,
      threshold: COMMUNITY_THRESHOLD,
      studentCount,
      totalMembers: community.totalMembers || 0,
      members: community.members || [],
    });
  } catch (error) {
    console.error('Get community members error:', error);
    return NextResponse.json(
      { error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

