import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/db';
import User from '../../../../models/User';
import Emergency from '../../../../models/Emergency';
import Transaction from '../../../../models/Transaction';
import Report from '../../../../models/Report';
import { getUserIdFromRequest } from '../../../../lib/request';

export const dynamic = 'force-dynamic';

export async function GET(request) {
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

    const [totalUsers, verifiedUsers, premiumUsers, emergencyOpen, revenueRows, reportsOpen] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ verifiedCollege: true }),
      User.countDocuments({ plan: 'premium' }),
      Emergency.countDocuments({ status: 'Open' }),
      Transaction.aggregate([
        { $match: { unit: 'revenue', type: 'Spend' } },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
      ]),
      Report.countDocuments({ status: 'open' }),
    ]);

    const emergencyActivity = await Emergency.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 },
    ]);

    return NextResponse.json({
      success: true,
      metrics: {
        totalUsers,
        verifiedUsers,
        premiumUsers,
        emergencyOpen,
        totalRevenue: revenueRows?.[0]?.totalRevenue || 0,
        reportsOpen,
      },
      emergencyActivity,
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

