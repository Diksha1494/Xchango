import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '../../../../lib/db';
import Emergency from '../../../../models/Emergency';
import User from '../../../../models/User';
import Transaction from '../../../../models/Transaction';
import Notification from '../../../../models/Notification';
import { verifyToken } from '../../../../lib/auth';
import { XP_RULES, awardXp } from '../../../../lib/gamification';
import { deductTokensAtomic, TOKEN_RULES } from '../../../../lib/tokenEconomy';

export const dynamic = 'force-dynamic';

// PATCH - Resolve emergency and reward helper
export async function PATCH(request, { params }) {
  try {
    await dbConnect();

    // Get token from cookies
    const cookieStore = cookies();
    const token = cookieStore.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Verify token
    const decoded = verifyToken(token.value);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { action } = body;

    // Find emergency
    const emergency = await Emergency.findById(params.id);
    if (!emergency) {
      return NextResponse.json(
        { error: 'Emergency not found' },
        { status: 404 }
      );
    }

    if (action === 'help') {
      // Someone wants to help
      if (emergency.status !== 'Open') {
        return NextResponse.json(
          { error: 'This emergency is no longer open' },
          { status: 400 }
        );
      }

      if (emergency.postedBy.toString() === decoded.userId) {
        return NextResponse.json(
          { error: 'You cannot help your own emergency' },
          { status: 400 }
        );
      }

      emergency.status = 'In Progress';
      emergency.helpedBy = decoded.userId;
      await emergency.save();

      const populatedEmergency = await Emergency.findById(emergency._id)
        .populate('postedBy', 'name college email')
        .populate('helpedBy', 'name email');

      return NextResponse.json({
        success: true,
        message: 'You are now helping with this emergency!',
        emergency: populatedEmergency,
      });
    }

    if (action === 'boost') {
      if (emergency.postedBy.toString() !== decoded.userId) {
        return NextResponse.json(
          { error: 'Only poster can boost this emergency' },
          { status: 403 }
        );
      }

      if (emergency.status !== 'Open') {
        return NextResponse.json(
          { error: 'Only open emergencies can be boosted' },
          { status: 400 }
        );
      }

      const poster = await User.findById(decoded.userId);
      if ((poster.tokens || 0) < TOKEN_RULES.EMERGENCY_BOOST_COST) {
        return NextResponse.json(
          { error: 'Insufficient tokens' },
          { status: 400 }
        );
      }

      const updatedPoster = await deductTokensAtomic({
        userId: poster._id,
        amount: TOKEN_RULES.EMERGENCY_BOOST_COST,
        type: 'boost',
        description: `Emergency boost: ${emergency.title}`,
      });

      if (!updatedPoster) {
        return NextResponse.json(
          { error: 'Insufficient tokens' },
          { status: 400 }
        );
      }

      emergency.priority = 'high';
      emergency.boosted = true;
      emergency.expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await emergency.save();

      await Transaction.create({
        userId: updatedPoster._id,
        type: 'Spend',
        unit: 'tokens',
        amount: TOKEN_RULES.EMERGENCY_BOOST_COST,
        reason: `Emergency boost: ${emergency.title}`,
        relatedTo: 'Emergency',
        relatedId: emergency._id,
      });

      return NextResponse.json({
        success: true,
        message: 'Emergency boosted for 1 hour',
        emergency,
      });
    }

    if (action === 'resolve') {
      // Mark as resolved (only by poster)
      if (emergency.postedBy.toString() !== decoded.userId) {
        return NextResponse.json(
          { error: 'Only the poster can mark this as resolved' },
          { status: 403 }
        );
      }

      if (emergency.status === 'Resolved') {
        return NextResponse.json(
          { error: 'Already resolved' },
          { status: 400 }
        );
      }

      emergency.status = 'Resolved';
      emergency.resolvedAt = new Date();
      await emergency.save();

      // Reward helper with bonus XPoints if someone helped
      if (emergency.helpedBy) {
        const helper = await User.findById(emergency.helpedBy);

        // Legacy XPoints reward + new XP reward
        let bonusPoints = 20;
        if (emergency.urgency === 'High') bonusPoints = 50;
        else if (emergency.urgency === 'Medium') bonusPoints = 30;

        helper.xpoints += bonusPoints;
        awardXp(helper, XP_RULES.EMERGENCY_COMPLETED);
        await helper.save();

        // Create transaction
        await Transaction.create({
          userId: helper._id,
          type: 'Earn',
          unit: 'xpoints',
          amount: bonusPoints,
          reason: `Emergency help completed: ${emergency.title}`,
          relatedTo: 'Emergency',
          relatedId: emergency._id,
        });

        await Notification.create({
          userId: helper._id,
          type: 'emergency',
          message: 'Emergency completed. You earned rewards.',
          relatedId: emergency._id,
        });

        return NextResponse.json({
          success: true,
          message: `Emergency resolved! Helper rewarded with ${bonusPoints} XPoints and +20 XP.`,
          emergency,
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Emergency marked as resolved',
        emergency,
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Update emergency error:', error);
    return NextResponse.json(
      { error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}

