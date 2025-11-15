import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';
import Reservation from '@/models/Reservation';

export async function GET(request: Request) {
  try {
    await connectDB();

    const url = new URL(request.url);
    const roomType = url.searchParams.get('roomType');
    const start = url.searchParams.get('start');
    const end = url.searchParams.get('end');

    if (!roomType || !start || !end) {
      return NextResponse.json({ error: 'roomType, start and end are required' }, { status: 400 });
    }

    const checkIn = new Date(start);
    const checkOut = new Date(end);
    checkIn.setHours(0, 0, 0, 0);
    checkOut.setHours(23, 59, 59, 999);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkIn >= checkOut) {
      return NextResponse.json({ error: 'Invalid start/end dates' }, { status: 400 });
    }

    // find all rooms of this type that are marked available
    const rooms = await Room.find({ type: roomType }).lean();
    const roomIds = rooms.map(r => r._id);

    // find any reservations that conflict with the requested dates for these rooms
    const conflicts = await Reservation.find({
      room: { $in: roomIds },
      status: { $in: ['pending', 'confirmed', 'checked-in'] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn }
    }).lean();

    const conflictedRoomIds = new Set(conflicts.map((c: any) => String(c.room)));
    const availableRooms = rooms.filter(r => !conflictedRoomIds.has(String(r._id)));

    return NextResponse.json({ success: true, total: rooms.length, available: availableRooms.length });
  } catch (err) {
    console.error('Failed to compute availability by type', err);
    return NextResponse.json({ error: 'Failed to compute availability' }, { status: 500 });
  }
}
