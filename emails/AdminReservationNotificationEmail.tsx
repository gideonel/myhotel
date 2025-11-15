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

interface AdminReservationNotificationEmailProps {
  guestName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  reservationId: string;
  totalAmount: number;
}

export default function AdminReservationNotificationEmail({
  guestName,
  roomType,
  checkIn,
  checkOut,
  reservationId,
  totalAmount,
}: AdminReservationNotificationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>New Reservation Alert - Royal Hotel</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>New Reservation Alert</Heading>
          
          <Text style={paragraph}>
            A new reservation has been made at Royal Hotel.
          </Text>

          <Section style={section}>
            <Text style={sectionHeader}>Reservation Details:</Text>
            <Text style={details}>Guest Name: {guestName}</Text>
            <Text style={details}>Room Type: {roomType}</Text>
            <Text style={details}>Check-in: {checkIn}</Text>
            <Text style={details}>Check-out: {checkOut}</Text>
            <Text style={details}>Reservation ID: {reservationId}</Text>
            <Text style={details}>Total Amount: ${totalAmount}</Text>
          </Section>

          <Hr style={hr} />

          <Text style={paragraph}>
            Please ensure the following actions are taken:
          </Text>
          
          <Text style={details}>
            • Update room availability in the system
          </Text>
          <Text style={details}>
            • Prepare guest welcome package
          </Text>
          <Text style={details}>
            • Review any special requests
          </Text>
          <Text style={details}>
            • Schedule room cleaning before arrival
          </Text>

          <Text style={paragraph}>
            You can view full reservation details in the admin dashboard.
          </Text>

          <Text style={footer}>
            This is an automated notification. Please do not reply to this message.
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