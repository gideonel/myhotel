import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface ReservationConfirmationEmailProps {
  firstName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  reservationId: string;
  originalPrice?: number;
  discountAmount?: number;
}

export default function ReservationConfirmationEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  totalPrice,
  reservationId,
  originalPrice,
  discountAmount,
}: ReservationConfirmationEmailProps) {
  const baseUrl = process.env.NEXTAUTH_URL;

  return (
    <Html>
      <Head />
      <Preview>Your Royal Hotel Reservation Confirmation</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Reservation Confirmation</Heading>
          
          <Text style={paragraph}>Dear {firstName},</Text>
          
          <Text style={paragraph}>
            Thank you for choosing Royal Hotel. Your reservation has been confirmed!
          </Text>

          <Section style={section}>
            <Text style={sectionHeader}>Reservation Details:</Text>
            <Text style={details}>Room Type: {roomType}</Text>
            <Text style={details}>Check-in: {checkIn}</Text>
            <Text style={details}>Check-out: {checkOut}</Text>
            {typeof originalPrice === 'number' && (
              <Text style={details}>Original Price: ${originalPrice.toFixed(2)}</Text>
            )}
            {discountAmount && discountAmount > 0 && (
              <Text style={details}>Discount: -${discountAmount.toFixed(2)}</Text>
            )}
            <Text style={details}>Total Price: ${totalPrice.toFixed(2)}</Text>
            <Text style={details}>Reservation ID: {reservationId}</Text>
          </Section>

          <Hr style={hr} />

          <Text style={paragraph}>
            You can view your reservation details and make changes by visiting your account:
          </Text>

          <Link
            href={`${baseUrl}/reservations`}
            style={button}
          >
            View Reservation
          </Link>

          <Text style={paragraph}>
            If you have any questions or need assistance, please don't hesitate to contact us.
          </Text>

          <Text style={paragraph}>
            We look forward to welcoming you to Royal Hotel!
          </Text>

          <Hr style={hr} />

          <Text style={footer}>
            This email was sent by Royal Hotel. Please do not reply to this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#f6f9fc',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '40px 20px',
  maxWidth: '600px',
};

const heading = {
  fontSize: '24px',
  fontWeight: '700',
  lineHeight: '1.25',
  color: '#1B1B3A',
  textAlign: 'center' as const,
  margin: '16px 0',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '1.5',
  color: '#4a5568',
  margin: '16px 0',
};

const section = {
  backgroundColor: '#f8fafc',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 0',
};

const sectionHeader = {
  fontSize: '18px',
  fontWeight: '600',
  color: '#1B1B3A',
  margin: '0 0 16px',
};

const details = {
  fontSize: '16px',
  color: '#4a5568',
  margin: '8px 0',
};

const button = {
  backgroundColor: '#C8A97E',
  borderRadius: '6px',
  color: '#1B1B3A',
  display: 'inline-block',
  fontWeight: '600',
  fontSize: '16px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  padding: '12px 24px',
  margin: '16px 0',
};

const hr = {
  borderColor: '#e2e8f0',
  margin: '24px 0',
};

const footer = {
  fontSize: '14px',
  color: '#a0aec0',
  textAlign: 'center' as const,
  margin: '16px 0',
};