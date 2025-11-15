import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    await connectDB();

    const { checkIn, checkOut, adults, children, roomType, rate, amenities, query: q } = body as any;

    const query: any = {};
    if (roomType) query.type = roomType;
    if (amenities && Array.isArray(amenities) && amenities.length) query.amenities = { $all: amenities };

    // text search by query string across type/description
    if (q && typeof q === 'string' && q.trim().length > 0) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ type: regex }, { description: regex }];
    }

    let rooms = await Room.find(query).lean();

    // Sort by rate if requested
    if (rate === 'low') rooms = rooms.sort((a: any, b: any) => a.price - b.price);
    if (rate === 'high') rooms = rooms.sort((a: any, b: any) => b.price - a.price);

    return NextResponse.json(rooms);
  } catch (error) {
    console.error('searchRooms error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
