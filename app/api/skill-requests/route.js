import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import SkillRequest from '../../../models/SkillRequest';
import { getUserIdFromRequest } from '../../../lib/request';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const requests = await SkillRequest.find({
      $or: [{ requesterId: userId }, { teacherId: userId }],
    })
      .populate('skillId', 'title category')
      .populate('requesterId', 'name profilePicture')
      .populate('teacherId', 'name profilePicture')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, requests });
  } catch (error) {
    console.error('Get skill requests error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

