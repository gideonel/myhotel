import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface ReservationCancellationEmailProps {
  firstName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  reservationId: string;
  refundAmount?: number;
}

export default function ReservationCancellationEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  reservationId,
  refundAmount,
}: ReservationCancellationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Royal Hotel - Reservation Cancellation Confirmation</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Reservation Cancellation Confirmation</Heading>
          
          <Text style={paragraph}>Dear {firstName},</Text>
          
          <Text style={paragraph}>
            We confirm that your reservation at Royal Hotel has been cancelled as requested.
          </Text>

          <Section style={section}>
            <Text style={sectionHeader}>Cancelled Reservation Details:</Text>
            <Text style={details}>Room Type: {roomType}</Text>
            <Text style={details}>Check-in Date: {checkIn}</Text>
            <Text style={details}>Check-out Date: {checkOut}</Text>
            <Text style={details}>Reservation ID: {reservationId}</Text>
            {refundAmount && (
              <Text style={details}>Refund Amount: ${refundAmount}</Text>
            )}
          </Section>

          {refundAmount && (
            <>
              <Text style={paragraph}>
                A refund of ${refundAmount} will be processed to your original payment method. Please allow 5-10 business days for the refund to appear in your account.
              </Text>
              <Hr style={hr} />
            </>
          )}

          <Text style={paragraph}>
            We hope to have the opportunity to welcome you to Royal Hotel in the future.
          </Text>

          <Text style={paragraph}>
            If you have any questions about this cancellation or would like to make a new reservation, please don't hesitate to contact us.
          </Text>

          <Text style={footer}>
            This is an automated email. Please do not reply to this message.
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