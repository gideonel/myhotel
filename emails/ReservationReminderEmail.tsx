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

interface ReservationReminderEmailProps {
  firstName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  reservationId: string;
}

export default function ReservationReminderEmail({
  firstName,
  roomType,
  checkIn,
  checkOut,
  reservationId,
}: ReservationReminderEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Upcoming Stay Reminder - Royal Hotel</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>Your Stay is Coming Up!</Heading>
          
          <Text style={paragraph}>Dear {firstName},</Text>
          
          <Text style={paragraph}>
            We're excited to remind you about your upcoming stay at Royal Hotel. Here are your reservation details:
          </Text>

          <Section style={section}>
            <Text style={sectionHeader}>Reservation Details:</Text>
            <Text style={details}>Room Type: {roomType}</Text>
            <Text style={details}>Check-in: {checkIn}</Text>
            <Text style={details}>Check-out: {checkOut}</Text>
            <Text style={details}>Reservation ID: {reservationId}</Text>
          </Section>

          <Hr style={hr} />

          <Text style={paragraph}>
            Important Information for Your Stay:
          </Text>
          
          <Text style={details}>
            • Check-in time: Starting from 3:00 PM
          </Text>
          <Text style={details}>
            • Check-out time: Before 11:00 AM
          </Text>
          <Text style={details}>
            • Please bring a valid government-issued ID and your reservation number
          </Text>
          <Text style={details}>
            • All major credit cards are accepted
          </Text>

          <Text style={paragraph}>
            If you need to modify your reservation or have any questions, please contact our front desk at least 24 hours before your check-in time.
          </Text>

          <Hr style={hr} />

          <Text style={paragraph}>
            We're looking forward to welcoming you to Royal Hotel!
          </Text>

          <Text style={footer}>
            This is an automated reminder. Please do not reply to this message.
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