import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import User from '../../../../models/User';
import { getUserIdFromRequest } from '../../../../lib/request';
import { haversineDistanceKm, locationScore, normalizeText, parseDuration } from '../../../../lib/xconnect';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const skill = normalizeText(body?.skill);
    const description = normalizeText(body?.description);
    const duration = parseDuration(body?.duration);

    if (!skill) {
      return NextResponse.json({ error: 'Skill is required' }, { status: 400 });
    }

    const requester = await User.findById(userId).select('location locationCoords');
    if (!requester) {
      return NextResponse.json({ error: 'Requester not found' }, { status: 404 });
    }

    const skillRegex = new RegExp(skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const baseQuery = {
      _id: { $ne: userId },
      isAvailable: { $ne: false },
      $or: [
        { skillsOffered: { $elemMatch: { $regex: skillRegex } } },
        { skills: { $elemMatch: { $regex: skillRegex } } },
      ],
    };

    const candidates = await User.find(baseQuery)
      .select('name email skillsOffered skills rating tokens xcoins location locationCoords verifiedCollege isAvailable profilePicture skillProofBadges')
      .limit(40)
      .lean();

    const ranked = candidates
      .map((candidate) => {
        const distanceKm = haversineDistanceKm(requester.locationCoords, candidate.locationCoords);
        const proximityScore = Number.isFinite(distanceKm)
          ? Math.max(0, 20 - Math.floor(distanceKm))
          : locationScore(requester.location, candidate.location);
        const score = (candidate.rating || 0) * 10 + (candidate.verifiedCollege ? 8 : 0) + proximityScore;
        return {
          ...candidate,
          score,
          xcoins: candidate.xcoins ?? candidate.tokens ?? 0,
          distanceKm: Number.isFinite(distanceKm) ? Number(distanceKm.toFixed(2)) : null,
        };
      })
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({
      success: true,
      query: { skill, description, duration },
      matches: ranked,
    });
  } catch (error) {
    console.error('XConnect match error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
