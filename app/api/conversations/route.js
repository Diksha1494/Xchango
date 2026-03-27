import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import User from '../../../models/User';
import Conversation from '../../../models/Conversation';
import { getUserIdFromRequest } from '../../../lib/request';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const conversations = await Conversation.find({ participants: userId })
      .populate('participants', 'name profilePicture college')
      .sort({ lastMessageAt: -1 });

    return NextResponse.json({
      success: true,
      conversations,
    });
  } catch (error) {
    console.error('Get conversations error:', error);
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
    const { participantId, skillRequestId } = body;

    if (!participantId || participantId === userId) {
      return NextResponse.json({ error: 'Invalid participant' }, { status: 400 });
    }

    const participant = await User.findById(participantId).select('_id');
    if (!participant) {
      return NextResponse.json({ error: 'Participant not found' }, { status: 404 });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [userId, participantId], $size: 2 },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [userId, participantId],
        skillRequestId: skillRequestId || null,
      });
    }

    const populatedConversation = await Conversation.findById(conversation._id)
      .populate('participants', 'name profilePicture college');

    return NextResponse.json({
      success: true,
      conversation: populatedConversation,
    });
  } catch (error) {
    console.error('Create conversation error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

