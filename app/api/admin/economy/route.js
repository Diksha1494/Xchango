import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import User from '../../../../models/User';
import Transaction from '../../../../models/Transaction';
import { getUserIdFromRequest } from '../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    await dbConnect();

    const adminId = getUserIdFromRequest(request);
    if (!adminId) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const admin = await User.findById(adminId).select('role');
    if (admin?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { userId, tokenDelta = 0, xpDelta = 0, reason = 'Admin adjustment' } = body;

    const target = await User.findById(userId);
    if (!target) {
      return NextResponse.json({ error: 'Target user not found' }, { status: 404 });
    }

    if (Number(tokenDelta) !== 0) {
      target.tokens = Math.max(0, Number(target.tokens || 0) + Number(tokenDelta));
      await Transaction.create({
        userId: target._id,
        type: Number(tokenDelta) >= 0 ? 'Earn' : 'Spend',
        unit: 'tokens',
        amount: Math.abs(Number(tokenDelta)),
        reason,
        relatedTo: 'Admin',
      });
    }

    if (Number(xpDelta) !== 0) {
      target.xp = Math.max(0, Number(target.xp || 0) + Number(xpDelta));
      await Transaction.create({
        userId: target._id,
        type: Number(xpDelta) >= 0 ? 'Earn' : 'Spend',
        unit: 'xpoints',
        amount: Math.abs(Number(xpDelta)),
        reason,
        relatedTo: 'Admin',
      });
    }

    await target.save();

    return NextResponse.json({ success: true, user: target });
  } catch (error) {
    console.error('Admin economy update error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

