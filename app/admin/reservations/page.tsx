import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import ReservationsClient from './ReservationClient';

export default async function ReservationsPage() {
  const session = await getServerSession();
  if (!session?.user) redirect('/login');

  return <ReservationsClient />;
}
 