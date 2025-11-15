import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import { sendPaymentConfirmationEmail, sendAdminReservationNotification } from '@/lib/email';
import { formatDate } from '@/lib/utils';

export async function POST(req: Request) {
  const body = await req.text();
  const hash = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!).update(body).digest('hex');
  const signature = headers().get('x-paystack-signature');

  if (!process.env.PAYSTACK_SECRET_KEY) {
    throw new Error('PAYSTACK_SECRET_KEY is not set');
  }

  try {
    // Verify webhook signature
    if (hash !== signature) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    const event = JSON.parse(body);

    if (event.event === 'charge.success') {
      const { reference, metadata } = event.data;
      const reservationId = metadata.reservationId;

      await connectDB();
      
      // Update reservation status
      await Reservation.findByIdAndUpdate(reservationId, {
        status: 'confirmed',
        paymentStatus: 'completed',
        paymentId: reference,
      });

      const reservation = await Reservation.findById(reservationId).populate('room user');
      
      if (!reservation) {
        throw new Error('Reservation not found');
      }

      // Send payment confirmation email to guest
      await sendPaymentConfirmationEmail({
        firstName: reservation.user.firstName,
        roomType: reservation.room.type,
        checkIn: formatDate(reservation.checkIn),
        checkOut: formatDate(reservation.checkOut),
        totalPrice: reservation.totalPrice,
        reservationId: reservation._id.toString(),
        email: reservation.user.email,
      });

      // Send notification to admin
      await sendAdminReservationNotification({
        guestName: `${reservation.user.firstName} ${reservation.user.lastName}`,
        roomType: reservation.room.type,
        checkIn: formatDate(reservation.checkIn),
        checkOut: formatDate(reservation.checkOut),
        totalPrice: reservation.totalPrice,
        reservationId: reservation._id.toString(),
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook error' },
      { status: 400 }
    );
  }
}