import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import User from '@/models/User';

export async function GET(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // attempt to resolve id if only email is present
  let userId = (session.user as any).id;
  if (!userId && (session.user as any).email) {
    await connectDB();
    const u = await User.findOne({ email: (session.user as any).email });
    if (u) userId = u._id.toString();
  }

  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const reservations = await Reservation.find({ user: userId })
    .populate('room', 'type price')
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ reservations });
}
