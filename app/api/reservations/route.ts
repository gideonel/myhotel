// app/api/reservations/route.ts
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/Reservation";
import Discount from '@/models/Discount';
import Room from "@/models/Room";
import User from "@/models/User";
import mongoose from 'mongoose';
import { sendReservationConfirmationEmail } from '@/lib/email';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/authConfig";

// Generate a unique booking reference
function generateBookingReference() {
  return "BR-" + Math.random().toString(36).substring(2, 10).toUpperCase();
}

export async function POST(request: Request) {
  try {
    await connectDB();

  // Get logged-in user session
  const session = await getServerSession(authOptions) as any;
  // DEBUG: log session to help troubleshoot 401 issues when creating reservations
  console.log('[DEBUG] /api/reservations POST - session:', JSON.stringify(session));
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    // If session doesn't include a user id (some setups attach only email), try to resolve it
    if (!session.user.id && session.user.email) {
      // attempt to find user by email and attach id
      const u = await User.findOne({ email: session.user.email });
      if (u) {
        // @ts-ignore - attach resolved id
        session.user.id = u._id.toString();
      }
    }

    if (!session.user.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please login." },
        { status: 401 }
      );
    }

    const data = await request.json();

    // Validate roomId
    if (!data.roomId || typeof data.roomId !== 'string' || !mongoose.Types.ObjectId.isValid(data.roomId)) {
      return NextResponse.json({ success: false, error: 'Invalid or missing roomId' }, { status: 400 });
    }

    // Fetch the room
    const room = await Room.findById(data.roomId);
    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
      );
    }

    // Parse check-in and check-out dates (normalize to local day boundaries)
    let checkIn: Date;
    let checkOut: Date;
    if (data.checkIn && data.checkOut) {
      // accept ISO date strings from client (date-only format YYYY-MM-DD)
      checkIn = new Date(data.checkIn);
      checkOut = new Date(data.checkOut);
    } else {
      // legacy fields (arrivalDate + arrivalTime)
      checkIn = new Date(data.arrivalDate + "T" + data.arrivalTime);
      checkOut = new Date(data.departureDate + "T" + data.departureTime);
    }

    // Normalize to avoid timezone/off-by-one issues: treat checkIn at start of day and checkOut at end of day
    checkIn.setHours(0, 0, 0, 0);
    checkOut.setHours(23, 59, 59, 999);

    // Validate dates
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime()) || checkIn >= checkOut) {
      return NextResponse.json({ success: false, error: 'Invalid check-in/check-out dates' }, { status: 400 });
    }

    // Calculate total price (nights * room price)
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const originalPrice = diffDays * room.price;
    let discountAmount = 0;
    let appliedDiscountCode: string | undefined = undefined;

    // If a discount code is provided, validate and compute discount
    if (data.discountCode && typeof data.discountCode === 'string' && data.discountCode.trim() !== '') {
      const code = data.discountCode.trim().toUpperCase();
      const discount = await Discount.findOne({ code });
      if (!discount || !discount.active) {
        return NextResponse.json({ success: false, error: 'Invalid or expired discount code' }, { status: 400 });
      }

      const now = new Date();
      if ((discount.startsAt && discount.startsAt > now) || (discount.endsAt && discount.endsAt < now)) {
        return NextResponse.json({ success: false, error: 'Discount code is not active' }, { status: 400 });
      }

      if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
        return NextResponse.json({ success: false, error: 'Discount usage limit exceeded' }, { status: 400 });
      }

      // compute discount amount
      if (discount.type === 'percentage') {
        discountAmount = +(originalPrice * (discount.value / 100));
      } else {
        discountAmount = +discount.value;
      }

      // Cap discount to not exceed total
      if (discountAmount > originalPrice) discountAmount = originalPrice;

      appliedDiscountCode = discount.code;
    }

    const totalPrice = Math.max(0, originalPrice - discountAmount);

    // Server-side availability re-check to avoid race conditions
    // Support bulk booking: if client provided a roomType + quantity, try to reserve multiple rooms of that type
    if (data.bulk && data.roomType && data.quantity && Number(data.quantity) > 0) {
      const quantity = Math.max(1, Number(data.quantity));
      // find rooms of this type
      const candidateRooms = await Room.find({ type: data.roomType, status: 'available' }).lean();
      const candidateIds = candidateRooms.map(r => r._id);

      // find conflicting reservations for those rooms
      const conflicts = await Reservation.find({
        room: { $in: candidateIds },
        status: { $in: ['pending', 'confirmed', 'checked-in'] },
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn }
      }).lean();

      const conflictedRoomIds = new Set(conflicts.map((c: any) => String(c.room)));
      const availableRooms = candidateRooms.filter(r => !conflictedRoomIds.has(String(r._id)));

      if (availableRooms.length < quantity) {
        return NextResponse.json({
          success: false,
          error: 'Not enough rooms available for the selected dates',
          available: availableRooms.length,
          requested: quantity,
        }, { status: 409 });
      }

      // Create reservations for the first `quantity` available rooms
      const createdReservations: any[] = [];
      for (let i = 0; i < quantity; i++) {
        const r = availableRooms[i];
        const bookingReferenceItem = generateBookingReference();

        const reservation = await Reservation.create({
          user: session.user.id,
          room: r._id,
          checkIn,
          checkOut,
          guests: data.guests || 1,
          totalPrice,
          originalPrice,
          discountCode: appliedDiscountCode,
          discountAmount,
          bookingReference: bookingReferenceItem,
          specialRequests: data.specialRequest || '',
          status: 'pending',
          paymentStatus: 'pending'
        });

        const populated = await Reservation.findById(reservation._id).populate('user', 'firstName lastName email').populate('room', 'type price');
        createdReservations.push(populated);
      }

      // Best-effort: increment discount usedCount
      try {
        if (appliedDiscountCode) {
          await Discount.updateOne({ code: appliedDiscountCode }, { $inc: { usedCount: quantity } });
        }
      } catch (e) {
        console.error('Failed to increment discount usedCount for bulk booking', e);
      }

      return NextResponse.json({ success: true, reservations: createdReservations }, { status: 201 });
    }

    // Single-room path continues below
    const conflict = await Reservation.findOne({
      room: room._id,
      status: { $in: ['pending', 'confirmed', 'checked-in'] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn }
    });

    if (conflict) {
      // Include some conflict details for debugging / UX (bookingReference and dates)
      return NextResponse.json({
        success: false,
        error: 'Selected dates are no longer available',
        conflict: {
          id: conflict._id,
          bookingReference: (conflict as any).bookingReference,
          checkIn: conflict.checkIn,
          checkOut: conflict.checkOut,
        }
      }, { status: 409 });
    }

    // Generate booking reference
    const bookingReference = generateBookingReference();

    // Create reservation
    const reservation = await Reservation.create({
      user: session.user.id,   // associate logged-in user
      room: room._id,
      checkIn,
      checkOut,
      guests: data.guests,
      totalPrice,
      originalPrice,
      discountCode: appliedDiscountCode,
      discountAmount,
      bookingReference,
      specialRequests: data.specialRequest || "",
      status: "pending",
      paymentStatus: "pending",
    });

    // Re-fetch reservation with populated user and room
    const populatedReservation = await Reservation.findById(reservation._id)
      .populate("user", "firstName lastName email")
      .populate("room", "type price");
    // Send confirmation email (best-effort)
    try {
      if (populatedReservation && populatedReservation.user && populatedReservation.user.email) {
        const mailInfo = await sendReservationConfirmationEmail({
          email: (populatedReservation.user as any).email,
          firstName: (populatedReservation.user as any).firstName,
          roomType: (populatedReservation.room as any).type,
          checkIn: populatedReservation.checkIn?.toISOString?.() || '',
          checkOut: populatedReservation.checkOut?.toISOString?.() || '',
          totalPrice: populatedReservation.totalPrice,
          reservationId: populatedReservation._id.toString(),
        });
        console.log('[DEBUG] reservation confirmation mailInfo:', mailInfo?.messageId || mailInfo);
      }
    } catch (e) {
      console.error('Failed to send reservation confirmation email', e);
    }

    // If a discount was applied, increment usedCount (best-effort)
    try {
      if (appliedDiscountCode) {
        await Discount.updateOne({ code: appliedDiscountCode }, { $inc: { usedCount: 1 } });
      }
    } catch (e) {
      console.error('Failed to increment discount usedCount', e);
    }

    return NextResponse.json({ success: true, reservation: populatedReservation }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating reservation:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
