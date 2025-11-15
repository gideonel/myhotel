# Email Notification System

This directory contains the email notification system for the Royal Hotel application. The system uses Resend for sending transactional emails and React Email for building email templates.

## Email Templates

### 1. PaymentConfirmationEmail
- Sent after successful payment processing
- Contains payment amount, room details, and reservation information
- Includes check-in/check-out instructions

### 2. ReservationReminderEmail
- Sent before the guest's check-in date
- Contains reservation details and important check-in information
- Includes hotel policies and requirements

### 3. ReservationCancellationEmail
- Sent when a reservation is cancelled
- Contains cancelled reservation details
- Includes refund information (if applicable)

### 4. AdminReservationNotificationEmail
- Sent to admin when a new reservation is made
- Contains guest details, reservation information, and payment amount
- Includes checklist for staff preparation

## Email Service Functions

Located in `lib/email.ts`:

```typescript
// Send payment confirmation to guest
sendPaymentConfirmationEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  totalPrice,
  reservationId,
})

// Send reservation reminder to guest
sendReservationReminderEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  reservationId,
})

// Send cancellation confirmation to guest
sendReservationCancellationEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  reservationId,
  refundAmount, // optional
})

// Send new reservation notification to admin
sendAdminReservationNotification({
  guestName,
  roomType,
  checkIn,
  checkOut,
  totalPrice,
  reservationId,
})
```

## Configuration

1. Set up environment variables:
```env
RESEND_API_KEY=your_resend_api_key
ADMIN_EMAIL=admin@yourhotel.com
```

2. In development, all emails are sent to `delivered@resend.dev` for testing
3. In production, emails are sent to actual email addresses

## Dependencies

- @react-email/components
- resend

## Usage

Import the required function from `lib/email.ts` and call it with the necessary data:

```typescript
import { sendPaymentConfirmationEmail } from '@/lib/email';

// After successful payment
await sendPaymentConfirmationEmail({
  firstName: 'John',
  roomType: 'Deluxe Suite',
  checkIn: '2024-03-01',
  checkOut: '2024-03-05',
  totalPrice: 599.99,
  reservationId: 'RES123456',
});
```