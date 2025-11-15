// lib/email.ts
import nodemailer from 'nodemailer';
import { render } from '@react-email/render';
import PaymentConfirmationEmail from '@/emails/PaymentConfirmationEmail';
import ReservationConfirmationEmail from '@/emails/ReservationConfirmationEmail';
import ReservationReminderEmail from '@/emails/ReservationReminderEmail';
import ReservationCancellationEmail from '@/emails/ReservationCancellationEmail';
import AdminReservationNotificationEmail from '@/emails/AdminReservationNotificationEmail';

if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
  console.warn(
    'GMAIL_USER or GMAIL_APP_PASSWORD not set. Nodemailer emails will fail until configured.'
  );
}

// ---------------- Nodemailer ----------------
export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ---------------- Email Types ----------------
interface EmailData {
  firstName?: string;
  roomType?: string;
  checkIn?: string;
  checkOut?: string;
  totalPrice?: number;
  reservationId?: string;
  guestName?: string;
  refundAmount?: number;
  email?: string;
  originalPrice?: number;
  discountAmount?: number;
}

// ---------------- Email Functions ----------------
export const sendConfirmationEmail = async (email: string, firstName: string) => {
  if (!email) throw new Error('Recipient email is required');

  const confirmationLink = `${process.env.NEXT_PUBLIC_APP_URL}/activate-account?email=${encodeURIComponent(email)}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1B1B3A; text-align: center;">✅ Profile Created Successfully!</h1>
      <p>Hi ${firstName},</p>
      <p>Thank you for signing up! We've sent a confirmation mail to <strong>${email}</strong>.</p>
      <p>Please click the link below to activate your account:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${confirmationLink}" 
           style="background-color: #1B1B3A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Activate Account
        </a>
      </div>
      <p>Didn't receive the email? You can <a href="${process.env.NEXT_PUBLIC_APP_URL}/resend-confirmation?email=${encodeURIComponent(email)}">click here to resend</a>.</p>
      <hr style="border-color: #e2e8f0; margin: 24px 0;" />
      <p style="color: #a0aec0; text-align: center; font-size: 14px;">
        This is an automated message. Please do not reply.
      </p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Registration Confirmation - Royal Hotel',
      html,
    });
    console.log('[MAIL] registration confirmation sent to', email, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] registration confirmation failed', err);
    throw err;
  }
};

export const sendPaymentConfirmationEmail = async (data: EmailData) => {
  if (!data.email) throw new Error('Recipient email is required');

  const html = await render(
    PaymentConfirmationEmail({
      firstName: data.firstName || '',
      roomType: data.roomType || '',
      checkIn: data.checkIn || '',
      checkOut: data.checkOut || '',
      totalPrice: data.totalPrice || 0,
      reservationId: data.reservationId || '',
      originalPrice: data.originalPrice,
      discountAmount: data.discountAmount,
    })
  );

  try {
    const info = await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: data.email,
      subject: 'Payment Confirmation - Royal Hotel',
      html,
    });
    console.log('[MAIL] payment confirmation sent to', data.email, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] payment confirmation failed', err);
    throw err;
  }
};

export const sendReservationReminderEmail = async (data: EmailData) => {
  if (!data.email) throw new Error('Recipient email is required');

  const html = await render(
    ReservationReminderEmail({
      firstName: data.firstName || '',
      roomType: data.roomType || '',
      checkIn: data.checkIn || '',
      checkOut: data.checkOut || '',
      reservationId: data.reservationId || '',
    })
  );

  try {
    const info = await transporter.sendMail({ from: process.env.GMAIL_USER, to: data.email, subject: 'Upcoming Stay Reminder - Royal Hotel', html });
    console.log('[MAIL] reservation reminder sent to', data.email, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] reservation reminder failed', err);
    throw err;
  }
};

export const sendReservationConfirmationEmail = async (data: EmailData) => {
  if (!data.email) throw new Error('Recipient email is required');

  const html = await render(
    ReservationConfirmationEmail({
      firstName: data.firstName || '',
      roomType: data.roomType || '',
      checkIn: data.checkIn || '',
      checkOut: data.checkOut || '',
      totalPrice: data.totalPrice || 0,
      reservationId: data.reservationId || '',
      originalPrice: data.originalPrice,
      discountAmount: data.discountAmount,
    })
  );

  try {
    const info = await transporter.sendMail({ from: process.env.GMAIL_USER, to: data.email, subject: 'Reservation Confirmation - Royal Hotel', html });
    console.log('[MAIL] reservation confirmation sent to', data.email, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] reservation confirmation failed', err);
    throw err;
  }
};

export const sendReservationCancellationEmail = async (data: EmailData) => {
  if (!data.email) throw new Error('Recipient email is required');

  const html = await render(
    ReservationCancellationEmail({
      firstName: data.firstName || '',
      roomType: data.roomType || '',
      checkIn: data.checkIn || '',
      checkOut: data.checkOut || '',
      reservationId: data.reservationId || '',
      refundAmount: data.refundAmount,
    })
  );

  try {
    const info = await transporter.sendMail({ from: process.env.GMAIL_USER, to: data.email, subject: 'Reservation Cancellation Confirmation - Royal Hotel', html });
    console.log('[MAIL] reservation cancellation sent to', data.email, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] reservation cancellation failed', err);
    throw err;
  }
};

export const sendAdminReservationNotification = async (data: EmailData) => {
  if (!process.env.ADMIN_EMAIL) throw new Error('ADMIN_EMAIL is not configured');

  const html = await render(
    AdminReservationNotificationEmail({
      guestName: data.guestName || '',
      roomType: data.roomType || '',
      checkIn: data.checkIn || '',
      checkOut: data.checkOut || '',
      reservationId: data.reservationId || '',
      totalAmount: data.totalPrice || 0,
    })
  );

  try {
    const info = await transporter.sendMail({ from: process.env.GMAIL_USER, to: process.env.ADMIN_EMAIL, subject: 'New Reservation Alert - Royal Hotel', html });
    console.log('[MAIL] admin reservation notification sent to', process.env.ADMIN_EMAIL, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] admin reservation notification failed', err);
    throw err;
  }
};

export const sendPasswordResetEmail = async (email: string, resetToken: string) => {
  if (!email) throw new Error('Recipient email is required');

  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #1B1B3A; text-align: center;">Reset Your Password</h1>
      <p>You requested to reset your password. Click the link below to create a new password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" 
           style="background-color: #1B1B3A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Reset Password
        </a>
      </div>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this change, you can safely ignore this email.</p>
      <hr style="border-color: #e2e8f0; margin: 24px 0;" />
      <p style="color: #a0aec0; text-align: center; font-size: 14px;">
        This is an automated email. Please do not reply.
      </p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Password Reset - Royal Hotel',
      html,
    });
    console.log('[MAIL] password reset sent to', email, 'messageId=', info?.messageId);
    return info;
  } catch (err) {
    console.error('[MAIL] password reset failed', err);
    throw err;
  }
};
