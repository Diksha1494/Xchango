import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import Emergency from '../../../../models/Emergency';
import Notification from '../../../../models/Notification';
import User from '../../../../models/User';
import { getUserIdFromRequest } from '../../../../lib/request';
import { haversineDistanceKm, locationScore, normalizeText } from '../../../../lib/xconnect';

const ALLOWED_TYPES = ['Medical', 'Technical', 'Transport', 'Safety'];

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const alerts = await Emergency.find({
      isXConnect: true,
      $or: [
        { userId },
        { responderId: userId },
        {
          targetedHelperIds: userId,
          connectStatus: 'pending',
          responderId: null,
          status: 'Open',
        },
      ],
    })
      .populate('userId', 'name profilePicture location')
      .populate('responderId', 'name profilePicture location')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return NextResponse.json({ success: true, alerts });
  } catch (error) {
    console.error('Get emergency alerts error:', error);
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
    const type = normalizeText(body?.type);
    const location = normalizeText(body?.location);
    const mode = body?.mode === 'video' ? 'video' : 'audio';
    const locationCoords = {
      lat: Number(body?.locationCoords?.lat),
      lng: Number(body?.locationCoords?.lng),
    };
    const description = normalizeText(body?.description) || `${type} emergency at ${location}`;

    if (!type || !location) {
      return NextResponse.json({ error: 'Emergency type and location are required' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json({ error: 'Invalid emergency type' }, { status: 400 });
    }

    const requester = await User.findById(userId).select('name location locationCoords');
    if (!requester) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const baseHelperQuery = {
      _id: { $ne: userId },
      isAvailable: { $ne: false },
    };

    let helperPool = await User.find({
      ...baseHelperQuery,
      verifiedCollege: true,
    })
      .select('name location locationCoords rating profilePicture verifiedCollege')
      .limit(80)
      .lean();

    if (!helperPool.length) {
      helperPool = await User.find(baseHelperQuery)
        .select('name location locationCoords rating profilePicture verifiedCollege')
        .limit(80)
        .lean();
    }

    const requesterCoords = Number.isFinite(locationCoords.lat) && Number.isFinite(locationCoords.lng)
      ? locationCoords
      : requester.locationCoords;

    const helpers = helperPool
      .map((helper) => {
        const distanceKm = haversineDistanceKm(requesterCoords, helper.locationCoords);
        const proximityScore = Number.isFinite(distanceKm)
          ? Math.max(0, 30 - Math.floor(distanceKm))
          : locationScore(location || requester.location, helper.location);

        return {
          ...helper,
          distanceKm: Number.isFinite(distanceKm) ? Number(distanceKm.toFixed(2)) : null,
          proximityScore,
        };
      })
      .filter((helper) => helper.proximityScore > 0 || (helper.distanceKm !== null && helper.distanceKm <= 30))
      .sort((a, b) => b.proximityScore - a.proximityScore || (b.rating || 0) - (a.rating || 0))
      .slice(0, 20);

    const emergency = await Emergency.create({
      title: `XConnect Emergency: ${type}`,
      description,
      urgency: 'High',
      deadline: new Date(Date.now() + 2 * 60 * 60 * 1000),
      category: 'Other',
      postedBy: userId,
      userId,
      type,
      location,
      locationCoords: Number.isFinite(locationCoords.lat) && Number.isFinite(locationCoords.lng)
        ? locationCoords
        : requester.locationCoords,
      isXConnect: true,
      connectStatus: 'pending',
      status: 'Open',
      priority: 'high',
      boosted: true,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      mode,
      targetedHelperIds: helpers.map((helper) => helper._id),
    });

    if (helpers.length) {
      await Notification.insertMany(
        helpers.map((helper) => ({
          userId: helper._id,
          type: 'emergency',
          message: `${requester.name || 'A student'} needs ${type} help at ${location}`,
          relatedId: emergency._id,
        }))
      );
    }

    return NextResponse.json(
      {
        success: true,
        emergency,
        helpers,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create emergency alert error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
