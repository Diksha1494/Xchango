import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import SkillRequest from '../../../../models/SkillRequest';
import Conversation from '../../../../models/Conversation';
import Notification from '../../../../models/Notification';
import User from '../../../../models/User';
import Transaction from '../../../../models/Transaction';
import { getUserIdFromRequest } from '../../../../lib/request';
import { XP_RULES, awardXp } from '../../../../lib/gamification';
import { rewardTokensAtomic, TOKEN_RULES } from '../../../../lib/tokenEconomy';

export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    const skillRequest = await SkillRequest.findById(params.id)
      .populate('requesterId', 'name')
      .populate('teacherId', 'name');

    if (!skillRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (action === 'accept') {
      if (skillRequest.teacherId._id.toString() !== userId) {
        return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
      }

      if (skillRequest.status !== 'Pending') {
        return NextResponse.json({ error: 'Only pending requests can be accepted' }, { status: 400 });
      }

      let conversation = await Conversation.findOne({
        participants: { $all: [skillRequest.requesterId._id, skillRequest.teacherId._id], $size: 2 },
      });

      if (!conversation) {
        conversation = await Conversation.create({
          participants: [skillRequest.requesterId._id, skillRequest.teacherId._id],
          skillRequestId: skillRequest._id,
        });
      }

      skillRequest.status = 'Accepted';
      skillRequest.conversationId = conversation._id;
      await skillRequest.save();

      const teacher = await User.findById(skillRequest.teacherId._id);
      teacher.responseRate = Math.min(1, Number(teacher.responseRate || 0) + 0.02);
      await teacher.save();

      await Notification.create({
        userId: skillRequest.requesterId._id,
        type: 'accepted',
        message: `${skillRequest.teacherId.name} accepted your skill request`,
        relatedId: conversation._id,
      });

      return NextResponse.json({
        success: true,
        message: 'Request accepted',
        conversationId: conversation._id,
      });
    }

    if (action === 'reject') {
      if (skillRequest.teacherId._id.toString() !== userId) {
        return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
      }

      if (skillRequest.status !== 'Pending') {
        return NextResponse.json({ error: 'Only pending requests can be rejected' }, { status: 400 });
      }

      skillRequest.status = 'Rejected';
      await skillRequest.save();

      const teacher = await User.findById(skillRequest.teacherId._id);
      teacher.responseRate = Math.min(1, Number(teacher.responseRate || 0) + 0.01);
      await teacher.save();

      await Notification.create({
        userId: skillRequest.requesterId._id,
        type: 'request',
        message: `${skillRequest.teacherId.name} rejected your skill request`,
        relatedId: skillRequest._id,
      });

      return NextResponse.json({ success: true, message: 'Request rejected' });
    }

    if (action === 'complete') {
      if (skillRequest.requesterId._id.toString() !== userId && skillRequest.teacherId._id.toString() !== userId) {
        return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
      }

      if (skillRequest.status !== 'Accepted') {
        return NextResponse.json({ error: 'Only accepted sessions can be completed' }, { status: 400 });
      }

      skillRequest.status = 'Completed';
      skillRequest.completedAt = new Date();
      await skillRequest.save();

      const teacher = await User.findById(skillRequest.teacherId._id);
      awardXp(teacher, TOKEN_RULES.HELP_COMPLETION_XP);
      teacher.completedSessions = (teacher.completedSessions || 0) + 1;
      teacher.completedRequests = (teacher.completedRequests || 0) + 1;
      await teacher.save();

      await rewardTokensAtomic({
        userId: teacher._id,
        amount: TOKEN_RULES.HELP_COMPLETION_REWARD,
        type: 'completion',
        description: 'Skill session completion reward',
        inc: {
          completedHelps: 1,
        },
      });

      const requester = await User.findById(skillRequest.requesterId._id);
      requester.completedRequests = (requester.completedRequests || 0) + 1;
      await requester.save();

      await Transaction.create({
        userId: teacher._id,
        type: 'Earn',
        unit: 'xpoints',
        amount: TOKEN_RULES.HELP_COMPLETION_XP,
        reason: 'Skill session completed (+XP)',
        relatedTo: 'Skill',
        relatedId: skillRequest.skillId,
      });

      await Transaction.create({
        userId: teacher._id,
        type: 'Earn',
        unit: 'tokens',
        amount: TOKEN_RULES.HELP_COMPLETION_REWARD,
        reason: `Help completion reward (+${TOKEN_RULES.HELP_COMPLETION_REWARD} tokens)`,
        relatedTo: 'Skill',
        relatedId: skillRequest.skillId,
      });

      await Notification.create({
        userId: skillRequest.teacherId._id,
        type: 'request',
        message: 'Session marked complete. You earned XP.',
        relatedId: skillRequest._id,
      });

      return NextResponse.json({ success: true, message: 'Session completed and helper rewarded' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Skill request action error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

