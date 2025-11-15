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

interface PaymentConfirmationEmailProps {
  firstName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  reservationId: string;
  originalPrice?: number;
  discountAmount?: number;
}

export default function PaymentConfirmationEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  totalPrice,
  reservationId,
  originalPrice,
  discountAmount,
}: PaymentConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your Royal Hotel Payment Confirmation</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Payment Confirmation</Heading>
          
          <Text style={paragraph}>Dear {firstName},</Text>
          
          <Text style={paragraph}>
            Thank you for your payment. We have successfully received your payment for your stay at Royal Hotel.
          </Text>

          <Section style={section}>
            <Text style={sectionHeader}>Payment Details:</Text>
            <Text style={details}>Room Type: {roomType}</Text>
            {typeof originalPrice === 'number' && (
              <Text style={details}>Original Price: ${originalPrice.toFixed(2)}</Text>
            )}
            {discountAmount && discountAmount > 0 && (
              <Text style={details}>Discount: -${discountAmount.toFixed(2)}</Text>
            )}
            <Text style={details}>Amount Paid: ${totalPrice.toFixed(2)}</Text>
            <Text style={details}>Room Type: {roomType}</Text>
            <Text style={details}>Check-in: {checkIn}</Text>
            <Text style={details}>Check-out: {checkOut}</Text>
            <Text style={details}>Reservation ID: {reservationId}</Text>
          </Section>

          <Hr style={hr} />

          <Text style={paragraph}>
            Important Information:
          </Text>
          
          <Text style={details}>
            • Check-in time: 3:00 PM
          </Text>
          <Text style={details}>
            • Check-out time: 11:00 AM
          </Text>
          <Text style={details}>
            • Please present your ID and reservation number at check-in
          </Text>

          <Hr style={hr} />

          <Text style={paragraph}>
            We look forward to providing you with an exceptional stay at Royal Hotel!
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