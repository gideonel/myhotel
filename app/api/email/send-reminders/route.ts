import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Reservation from '@/models/Reservation';
import { sendReservationReminderEmail } from '@/lib/email';
import { formatDate } from '@/lib/utils';

export async function POST() {
  try {
    await connectDB();
    
    // Find reservations where check-in is tomorrow and status is confirmed
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    const upcomingReservations = await Reservation.find({
      checkIn: {
        $gte: tomorrow,
        $lt: dayAfterTomorrow,
      },
      status: 'confirmed',
    }).populate('room user');

    // Send reminder emails
    const emailPromises = upcomingReservations.map(async (reservation) => {
      try {
        await sendReservationReminderEmail({
          firstName: reservation.user.firstName,
          roomType: reservation.room.type,
          checkIn: formatDate(reservation.checkIn),
          checkOut: formatDate(reservation.checkOut),
          reservationId: reservation._id.toString(),
        });

        // Update reservation to mark reminder as sent
        await Reservation.findByIdAndUpdate(reservation._id, {
          reminderSent: true,
        });
      } catch (error) {
        console.error(`Failed to send reminder for reservation ${reservation._id}:`, error);
      }
    });

    await Promise.all(emailPromises);

    return NextResponse.json({ 
      success: true,
      remindersSent: upcomingReservations.length,
    });
  } catch (error) {
    console.error('Error sending reminders:', error);
    return NextResponse.json(
      { error: 'Failed to send reminders' },
      { status: 500 }
    );
  }
}