import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/db';
import Conversation from '../../../../../models/Conversation';
import Message from '../../../../../models/Message';
import Notification from '../../../../../models/Notification';
import { getUserIdFromRequest } from '../../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const conversation = await Conversation.findById(params.conversationId).select('participants');
    if (!conversation || !conversation.participants.some((id) => id.toString() === userId)) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const messages = await Message.find({ conversationId: params.conversationId })
      .sort({ createdAt: 1 });

    return NextResponse.json({ success: true, messages });
  } catch (error) {
    console.error('Get messages error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const text = typeof body.message === 'string' ? body.message.trim() : '';

    if (!text) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const conversation = await Conversation.findById(params.conversationId).populate('participants', '_id name');
    if (!conversation || !conversation.participants.some((participant) => participant._id.toString() === userId)) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const receiver = conversation.participants.find((participant) => participant._id.toString() !== userId);
    if (!receiver) {
      return NextResponse.json({ error: 'Receiver not found' }, { status: 400 });
    }

    const message = await Message.create({
      conversationId: conversation._id,
      senderId: userId,
      receiverId: receiver._id,
      message: text,
    });

    conversation.lastMessage = text;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    await Notification.create({
      userId: receiver._id,
      type: 'message',
      message: 'You have a new message',
      relatedId: conversation._id,
    });

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

