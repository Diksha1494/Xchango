import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Transaction from '../../../models/Transaction';
import TokenTransaction from '../../../models/TokenTransaction';
import User from '../../../models/User';
import { verifyToken } from '../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    await dbConnect();

    const token = request.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const transactions = await Transaction.find({ userId: decoded.userId }).sort({ createdAt: -1 }).limit(50);
    const tokenTransactions = await TokenTransaction.find({ userId: decoded.userId }).sort({ createdAt: -1 }).limit(100);

    const tokenEarned = tokenTransactions
      .filter((item) => item.amount > 0)
      .reduce((sum, item) => sum + item.amount, 0);

    const tokenSpent = tokenTransactions
      .filter((item) => item.amount < 0)
      .reduce((sum, item) => sum + Math.abs(item.amount), 0);

    return NextResponse.json({
      success: true,
      currentBalance: user.xpoints || 0,
      currentTokenBalance: user.tokens || 0,
      currentXp: user.xp || 0,
      tokenEarned,
      tokenSpent,
      tokenTransactions,
      transactions,
    });
  } catch (error) {
    console.error('Wallet API error:', error);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}
