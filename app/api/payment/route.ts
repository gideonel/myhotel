import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Payment from '@/models/payment';
import Reservation from '@/models/Reservation';
import { sendPaymentConfirmationEmail } from '@/lib/email';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/authConfig';
import Discount from '@/models/Discount';
import { processRefund } from '@/lib/payments';

// Create Payment (Emulated)
export async function POST(request: Request) {
  await connectDB();
  try {
  // require authenticated user
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await request.json();
    const { reservationId, amount, cardDetails } = data;

    const reservation = await Reservation.findById(reservationId);
    if (!reservation) return NextResponse.json({ error: 'Reservation not found' }, { status: 404 });

    // Basic validation - do not store raw PAN/CVC. We accept them here but only persist last4 / brand.
    if (!cardDetails || !cardDetails.cardNumber) {
      return NextResponse.json({ error: 'Invalid card details' }, { status: 400 });
    }

    const cardNumber = String(cardDetails.cardNumber || '');
    const last4 = cardNumber.slice(-4);
    const brand = cardDetails.brand || 'card';

    const payment = await Payment.create({
      reservation: reservationId,
      amount,
      status: 'pending',
      method: 'card',
      card: {
        last4,
        brand,
        expiryMonth: cardDetails.expiryMonth,
        expiryYear: cardDetails.expiryYear
      }
    });

    // Mark reservation payment status as pending until admin approves
    reservation.paymentStatus = 'pending';
    await reservation.save();

    return NextResponse.json({ success: true, payment });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Payment failed' }, { status: 500 });
  }
}

// Admin Approve/Reject Payment
export async function PUT(request: Request) {
  await connectDB();
  try {
    const session: any = await getServerSession(authOptions as any);
    if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { paymentId, action } = data;

    const payment = await Payment.findById(paymentId);
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    if (action === 'approve') {
      payment.status = 'approved';
      await payment.save();

      // Update reservation
      try {
        const reservation = await Reservation.findById(payment.reservation).populate('user');
        if (reservation) {
          reservation.paymentStatus = 'completed';
          reservation.paymentId = payment._id.toString();
          await reservation.save();

          // send payment confirmation email
          try {
            const userEmail = (reservation.user as any)?.email;
            const firstName = (reservation.user as any)?.firstName || '';
            await sendPaymentConfirmationEmail({
              email: userEmail,
              firstName,
              roomType: (reservation as any).room?.type || '',
              checkIn: reservation.checkIn?.toISOString?.() || '',
              checkOut: reservation.checkOut?.toISOString?.() || '',
              totalPrice: reservation.totalPrice,
              reservationId: reservation._id.toString(),
            });
          } catch (e) {
            console.error('Failed to send payment confirmation email', e);
          }
        }
      } catch (e) {
        console.error('Failed to update reservation after payment approval', e);
      }
    } else if (action === 'reject') {
      payment.status = 'rejected';
      await payment.save();
    }

    return NextResponse.json({ success: true, payment });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 });
  }
}

// Admin delete payment
export async function DELETE(request: Request) {
  await connectDB();
  try {
    const session: any = await getServerSession(authOptions as any);
    if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { paymentId } = data;
    const payment = await Payment.findById(paymentId);
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    // If payment was linked to a reservation and was pending/completed, reset reservation paymentStatus
    if (payment.reservation) {
      try {
        const reservation = await Reservation.findById(payment.reservation);
        if (reservation) {
          reservation.paymentStatus = reservation.paymentStatus === 'pending' ? 'unpaid' : reservation.paymentStatus;
          await reservation.save();
        }
      } catch (e) {
        console.error('Failed to update reservation for deleted payment', e);
      }
    }

    await payment.remove();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to delete payment' }, { status: 500 });
  }
}

// Admin-triggered refund (refund a payment and update reservation/payment records)
export async function PATCH(request: Request) {
  await connectDB();
  try {
    const session: any = await getServerSession(authOptions as any);
    if (!session?.user || !['admin', 'staff'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { paymentId, amount } = data;
    if (!paymentId) return NextResponse.json({ error: 'paymentId required' }, { status: 400 });

    const payment = await Payment.findById(paymentId);
    if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

    // Call payment provider refund
    try {
      const refund = await processRefund(payment.transactionId || payment._id.toString(), amount || undefined);

      payment.status = 'refunded';
      await payment.save();

      // Update reservation linked to payment
      if (payment.reservation) {
        const reservation = await Reservation.findById(payment.reservation);
        if (reservation) {
          reservation.paymentStatus = 'refunded';
          await reservation.save();

          // If reservation had a discount and refund covers that booking, decrement usedCount
          try {
            if (reservation.discountCode) {
              await Discount.updateOne({ code: reservation.discountCode }, { $inc: { usedCount: -1 } });
              await Discount.updateOne({ code: reservation.discountCode, usedCount: { $lt: 0 } }, { $set: { usedCount: 0 } });
            }
          } catch (e) {
            console.error('Failed to adjust discount usedCount after refund', e);
          }
        }
      }

      // return NextResponse.json({ success: true, refund });
            return NextResponse.json({ success: true });
    } catch (err) {
      console.error('Refund failed', err);
      return NextResponse.json({ error: 'Refund failed' }, { status: 500 });
    }
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Failed to process refund' }, { status: 500 });
  }
}

// Get all payments (Admin)
export async function GET() {
  await connectDB();
  try {
    const payments = await Payment.find().populate('reservation');
    return NextResponse.json({ success: true, payments });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}
