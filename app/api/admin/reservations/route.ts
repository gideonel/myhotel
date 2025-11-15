import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';

export async function GET() {
  try {
    const session = await getServerSession(authOptions) as any;
    // DEBUG: log session to help troubleshoot 401 issues
    console.log('[DEBUG] admin/reservations GET - session:', JSON.stringify(session));
    if (!session?.user || !['admin', 'staff'].includes((session as any).user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const reservations = await Reservation.find().sort({ checkIn: 1 }).populate('room user').lean();
    return NextResponse.json({ success: true, reservations });
  } catch (error) {
    console.error('Error fetching reservations:', error);
    return NextResponse.json({ error: 'Failed to fetch reservations' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions) as any;
    console.log('[DEBUG] admin/reservations PUT - session:', JSON.stringify(session));
    if (!session?.user || !['admin', 'staff'].includes((session as any).user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    if (!data?.reservationId || typeof data.reservationId !== 'string') {
      return NextResponse.json({ error: 'reservationId required' }, { status: 400 });
    }

    await connectDB();
    const updated = await Reservation.findByIdAndUpdate(data.reservationId, { status: data.status }, { new: true });
    if (!updated) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
    return NextResponse.json({ success: true, reservation: updated });
  } catch (err) {
    console.error('Error updating reservation:', err);
    return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions) as any;
    console.log('[DEBUG] admin/reservations DELETE - session:', JSON.stringify(session));
    if (!session?.user || !['admin', 'staff'].includes((session as any).user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    if (!data?.reservationId || typeof data.reservationId !== 'string') {
      return NextResponse.json({ error: 'reservationId required' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Reservation.findByIdAndDelete(data.reservationId);
    if (!deleted) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error deleting reservation:', err);
    return NextResponse.json({ error: 'Failed to delete reservation' }, { status: 500 });
  }
}
 