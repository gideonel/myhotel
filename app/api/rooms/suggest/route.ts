import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Room from '@/models/Room';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';
    if (!q) return NextResponse.json([]);

    await connectDB();

    // case-insensitive partial match on type or description
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const rooms = await Room.find({ $or: [{ type: regex }, { description: regex }] })
      .limit(6)
      .lean();

    return NextResponse.json(rooms.map((r: any) => ({ _id: String(r._id), type: r.type, images: r.images || [], price: r.price })));
  } catch (error) {
    console.error('suggest route error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
