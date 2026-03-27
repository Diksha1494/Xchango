import { NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/db';
import Session from '../../../../../models/Session';
import User from '../../../../../models/User';
import TokenTransaction from '../../../../../models/TokenTransaction';
import { getUserIdFromRequest } from '../../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const body = await request.json();
    const sessionId = body?.sessionId;
    const amount = Number(body?.amount);

    if (!sessionId) {
      return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than zero' }, { status: 400 });
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      throw new Error('SESSION_NOT_FOUND');
    }

    if (String(session.requesterId) !== String(userId)) {
      throw new Error('FORBIDDEN');
    }

    const [requester, provider] = await Promise.all([
      User.findById(session.requesterId),
      User.findById(session.providerId),
    ]);

    if (!requester || !provider) {
      throw new Error('USER_NOT_FOUND');
    }

    const requesterBalance = requester.xcoins ?? requester.tokens ?? 0;
    const providerBalance = provider.xcoins ?? provider.tokens ?? 0;

    if (requesterBalance < amount) {
      throw new Error('INSUFFICIENT_TOKENS');
    }

    requester.tokens = requesterBalance - amount;
    requester.xcoins = requester.tokens;
    provider.tokens = providerBalance + amount;
    provider.xcoins = provider.tokens;
    session.coinsTransferred = (session.coinsTransferred || 0) + amount;

    await Promise.all([
      requester.save(),
      provider.save(),
      session.save(),
      TokenTransaction.create([
        {
          userId: requester._id,
          type: 'completion',
          amount: -amount,
          description: `XConnect transfer to ${provider.name || 'provider'}`,
        },
        {
          userId: provider._id,
          type: 'completion',
          amount,
          description: `XConnect transfer from ${requester.name || 'requester'}`,
        },
      ]),
    ]);

    const transferred = {
      sessionId: String(session._id),
      amount,
      requesterTokens: requester.tokens,
      providerTokens: provider.tokens,
    };

    return NextResponse.json({ success: true, transfer: transferred });
  } catch (error) {
    if (error?.message === 'SESSION_NOT_FOUND') {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    if (error?.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'Only requester can transfer session coins' }, { status: 403 });
    }
    if (error?.message === 'USER_NOT_FOUND') {
      return NextResponse.json({ error: 'Session users not found' }, { status: 404 });
    }
    if (error?.message === 'INSUFFICIENT_TOKENS') {
      return NextResponse.json({ error: 'Insufficient tokens' }, { status: 409 });
    }

    console.error('XConnect transfer error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
