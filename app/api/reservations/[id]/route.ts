import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import { sendReservationCancellationEmail } from '@/lib/email';
import Discount from '@/models/Discount';
import { formatDate } from '@/lib/utils';
import { getServerSession } from 'next-auth/next';
import { processRefund } from '@/lib/payments';


// Add this to your existing file

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const reservation = await Reservation.findById(params.id).populate("room user");
    if (!reservation) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    return NextResponse.json({ reservation });
  } catch (error) {
    console.error("Error fetching reservation:", error);
    return NextResponse.json({ error: "Failed to fetch reservation" }, { status: 500 });
  }
}


export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const session = await getServerSession();
    // allow user who owns reservation or staff/admin to cancel
    const reservation = await Reservation.findById(params.id).populate('room user');

    if (!reservation) {
      return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });
    }

    const isOwner = session?.user && session.user.email === (reservation.user as any).email;
    const isStaff = session?.user && ['admin', 'staff'].includes((session as any).user.role);

    if (!isOwner && !isStaff) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // If payment was completed, calculate penalty and process refund via Paystack
    let refundAmount: number | undefined;
    if (reservation.paymentStatus === 'completed' && reservation.paymentId) {
      try {
        // compute penalty using PenaltyRule(s)
        let penalty = 0;
        try {
          const PenaltyRule = (await import('@/models/PenaltyRule')).default;
          const rules = await PenaltyRule.find({ active: true }).sort({ priority: 1 }).lean();
          const now = new Date();
          const hoursUntilCheckin = Math.max(0, (reservation.checkIn.getTime() - now.getTime()) / (1000 * 60 * 60));
          for (const r of rules) {
            if (hoursUntilCheckin <= r.windowBeforeHours) {
              if (r.type === 'percentage') penalty = Math.max(penalty, (r.value / 100) * reservation.totalPrice);
              else penalty = Math.max(penalty, r.value);
            }
          }
        } catch (e) {
          console.error('Failed to evaluate penalty rules', e);
        }

        const refundable = Math.max(0, reservation.totalPrice - penalty);
        const refundResult = await processRefund(reservation.paymentId, refundable);
        if (refundResult && (refundResult.status === 'success' || refundResult.status === 'pending')) {
          refundAmount = refundable;
        }
      } catch (err) {
        console.error('Refund failed:', err);
      }
    }

    // Update reservation status
    await Reservation.findByIdAndUpdate(params.id, {
      status: 'cancelled',
      paymentStatus: refundAmount ? 'refunded' : 'cancelled',
    });

    // If a refund was issued and reservation had a discount code, decrement usedCount
    try {
      if (refundAmount && (reservation as any).discountCode) {
        const code = (reservation as any).discountCode;
        await Discount.updateOne({ code }, { $inc: { usedCount: -1 } });
        // ensure non-negative usedCount
        await Discount.updateOne({ code, usedCount: { $lt: 0 } }, { $set: { usedCount: 0 } });
      }
    } catch (err) {
      console.error('Failed to adjust discount usage on refund:', err);
    }

    // Send cancellation email to guest
    await sendReservationCancellationEmail({
      firstName: reservation.user.firstName,
      roomType: reservation.room.type,
      checkIn: formatDate(reservation.checkIn),
      checkOut: formatDate(reservation.checkOut),
      reservationId: reservation._id.toString(),
      refundAmount,
      email: (reservation.user as any).email,
    });

    return NextResponse.json({ success: true, message: 'Reservation cancelled successfully', refundAmount });
  } catch (error) {
    console.error('Error cancelling reservation:', error);
    return NextResponse.json(
      { error: 'Failed to cancel reservation' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession();
    if (!session?.user || !['admin', 'staff'].includes((session as any).user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const updates: any = {};
    if (data.status) updates.status = data.status;
    if (data.paymentStatus) updates.paymentStatus = data.paymentStatus;

    await connectDB();
    const reservation = await Reservation.findByIdAndUpdate(params.id, updates, { new: true }).populate('room user');
    if (!reservation) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });

    // If status changed to checked-in or checked-out, update room status accordingly
    const RoomModel: any = (reservation.room as any).constructor;
    if (data.status === 'checked-in') {
      await RoomModel.findByIdAndUpdate(reservation.room._id, { status: 'occupied' });
    }
    if (data.status === 'checked-out') {
      await RoomModel.findByIdAndUpdate(reservation.room._id, { status: 'available' });
    }

    return NextResponse.json({ success: true, reservation });
  } catch (error) {
    console.error('Error updating reservation:', error);
    return NextResponse.json({ error: 'Failed to update reservation' }, { status: 500 });
  }
}


export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch reservation with user info
    const reservation = await Reservation.findById(params.id).populate("user");
    if (!reservation) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 });
    }

    // Allow only owner to modify
    const isOwner = reservation.user.email === session.user.email;
    if (!isOwner) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Prevent editing if already checked in or cancelled
    if (reservation.status !== "pending") {
      return NextResponse.json(
        { error: "Cannot modify reservation after check-in or cancellation" },
        { status: 400 }
      );
    }

    const updates = await request.json();

    const allowedFields = [
      "roomType",
      "guests",
      "arrivalDate",
      "departureDate",
      "specialRequest",
    ];

    const sanitizedUpdates: any = {};
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        sanitizedUpdates[field] = updates[field];
      }
    }

    sanitizedUpdates.updatedAt = new Date();

    const updatedReservation = await Reservation.findByIdAndUpdate(
      params.id,
      sanitizedUpdates,
      { new: true }
    ).populate("room user");

    return NextResponse.json({
      success: true,
      message: "Reservation updated successfully",
      reservation: updatedReservation,
    });
  } catch (error) {
    console.error("Error modifying reservation:", error);
    return NextResponse.json(
      { error: "Failed to update reservation" },
      { status: 500 }
    );
  }
}
