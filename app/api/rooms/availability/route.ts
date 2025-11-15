import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import mongoose from 'mongoose';

export async function GET(request: Request) {
  try {
    await connectDB();
    const url = new URL(request.url);
    const roomId = url.searchParams.get('roomId');
    const start = url.searchParams.get('start');
    const end = url.searchParams.get('end');

    if (!roomId || !mongoose.Types.ObjectId.isValid(roomId)) {
      return NextResponse.json({ available: false, error: 'Invalid roomId' }, { status: 400 });
    }
    if (!start || !end) {
      return NextResponse.json({ available: false, error: 'start and end are required' }, { status: 400 });
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    // Normalize to day boundaries to match reservation creation logic
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    // Check for overlapping reservations (pending/confirmed/checked-in)
    const overlapping = await Reservation.findOne({
      room: roomId,
      status: { $in: ['pending', 'confirmed', 'checked-in'] },
      checkIn: { $lt: endDate },
      checkOut: { $gt: startDate }
    });

    return NextResponse.json({ available: !Boolean(overlapping) });
  } catch (err) {
    console.error('Availability check failed', err);
    return NextResponse.json({ error: 'Failed to check availability' }, { status: 500 });
  }
}
