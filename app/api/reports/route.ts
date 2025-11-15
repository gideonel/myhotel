import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import Room from '@/models/Room';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';

export async function GET(request: Request) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const url = new URL(request.url);
    const from = url.searchParams.get('from');
    const to = url.searchParams.get('to');

    const match: any = {};
    if (from || to) match.checkIn = {};
    if (from) match.checkIn.$gte = new Date(from as string);
    if (to) match.checkIn.$lte = new Date(to as string);

    const totalBookings = await Reservation.countDocuments(match);
    const revenueAgg = await Reservation.aggregate([
      { $match: match },
      { $group: { _id: null, revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } }
    ]);

    const rooms = await Room.find().lean();
    const roomUtil = await Reservation.aggregate([
      { $match: match },
      { $group: { _id: '$room', nights: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
      { $sort: { revenue: -1 } }
    ]);

    return NextResponse.json({ success: true, totalBookings, revenue: revenueAgg[0]?.revenue || 0, roomUtil, rooms });
  } catch (err) {
    console.error('Reports error', err);
    return NextResponse.json({ error: 'Failed to compute reports' }, { status: 500 });
  }
}
