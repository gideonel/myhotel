import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import RoomManagementClient from './RoomManagementClient';

export default async function RoomsPage() {
  const session = await getServerSession();
  if (!session?.user) redirect('/login');

  return <RoomManagementClient />;
}
