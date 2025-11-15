import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import { getServerSession } from 'next-auth/next';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['admin', 'staff'].includes((session as any).user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { status } = await req.json();
    await connectDB();
    const reservation = await Reservation.findByIdAndUpdate(params.id, { status }, { new: true }).populate('room user');
    if (!reservation) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });

    // update room status when checking in/out
    const RoomModel: any = (reservation.room as any).constructor;
    if (status === 'checked-in') await RoomModel.findByIdAndUpdate(reservation.room._id, { status: 'occupied' });
    if (status === 'checked-out') await RoomModel.findByIdAndUpdate(reservation.room._id, { status: 'available' });

    return NextResponse.json({ success: true, reservation });
  } catch (error) {
    console.error('Error updating reservation:', error);
    return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 });
  }
}
