import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import Room from '@/models/Room';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';

// Release unpaid reservations older than 1 hour
export async function POST(request: Request) {
  try {
    // Allow either an authenticated admin session OR a cron secret header
    const cronSecret = request.headers.get('x-cron-secret');
    let allowed = false;

    if (cronSecret && process.env.CRON_SECRET && cronSecret === process.env.CRON_SECRET) {
      allowed = true;
    } else {
      const session: any = await getServerSession(authOptions as any);
      if (session?.user && ['admin', 'staff'].includes(session.user.role)) allowed = true;
    }

    if (!allowed) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const cutoff = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago

    const toRelease = await Reservation.find({ paymentStatus: 'pending', createdAt: { $lte: cutoff } });
    let releasedCount = 0;

    for (const r of toRelease) {
      try {
        r.status = 'cancelled';
        r.paymentStatus = 'failed';
        await r.save();

        // try to free room
        if (r.room) {
          try {
            const room = await Room.findById(r.room);
            if (room) {
              room.status = 'available';
              await room.save();
            }
          } catch (e) {
            console.error('Failed to update room status during release', e);
          }
        }

        releasedCount++;
      } catch (e) {
        console.error('Failed to release reservation', r._id, e);
      }
    }

    return NextResponse.json({ success: true, released: releasedCount });
  } catch (err) {
    console.error('Release job error', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
