import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import { sendPaymentConfirmationEmail, sendAdminReservationNotification } from '@/lib/email';
import { formatDate } from '@/lib/utils';
import { verifyPayment } from '@/lib/payments';

export async function GET(req: Request, { params }: { params: { reservationId: string } }) {
  try {
    const url = new URL(req.url);
    const reference = url.searchParams.get('reference');
    if (!reference) return NextResponse.json({ error: 'Missing reference' }, { status: 400 });

    const verification = await verifyPayment(reference);
    if (!verification || verification.status !== 'success') {
      return NextResponse.json({ error: 'Payment not successful' }, { status: 400 });
    }

    await connectDB();
    const reservation = await Reservation.findById(params.reservationId).populate('room user');
    if (!reservation) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });

    // Update reservation
    reservation.status = 'confirmed';
    reservation.paymentStatus = 'completed';
    reservation.paymentId = reference;
    await reservation.save();

    // Send emails
    await sendPaymentConfirmationEmail({
      firstName: reservation.user.firstName,
      roomType: reservation.room.type,
      checkIn: formatDate(reservation.checkIn),
      checkOut: formatDate(reservation.checkOut),
      totalPrice: reservation.totalPrice,
      reservationId: reservation._id.toString(),
      email: reservation.user.email,
    });

    await sendAdminReservationNotification({
      guestName: `${reservation.user.firstName} ${reservation.user.lastName}`,
      roomType: reservation.room.type,
      checkIn: formatDate(reservation.checkIn),
      checkOut: formatDate(reservation.checkOut),
      totalPrice: reservation.totalPrice,
      reservationId: reservation._id.toString(),
    });

    // Redirect to success page
    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?reservationId=${reservation._id}`;
    return NextResponse.redirect(successUrl);
  } catch (error) {
    console.error('Payment verify error:', error);
    return NextResponse.json({ error: 'Failed to verify payment' }, { status: 500 });
  }
}
