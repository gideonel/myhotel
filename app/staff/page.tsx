import { getServerSession } from 'next-auth/next';
import Link from 'next/link';

export default async function StaffDashboard() {
  const session = await getServerSession();
  const name = (session as any)?.user?.name || 'Staff';

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Welcome, {name}</h1>
      <p className="mb-6">This is your staff dashboard where you can view today's reservations and quick actions.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/staff/reservations" className="p-4 border rounded hover:shadow">
          <h3 className="font-semibold">Manage Reservations</h3>
          <p className="text-sm text-gray-600">View and manage reservations assigned to front desk.</p>
        </Link>

        <Link href="/staff/checkin" className="p-4 border rounded hover:shadow">
          <h3 className="font-semibold">Check-In</h3>
          <p className="text-sm text-gray-600">Verify booking reference and check in guests.</p>
        </Link>

        <Link href="/staff/checkout" className="p-4 border rounded hover:shadow">
          <h3 className="font-semibold">Check-Out</h3>
          <p className="text-sm text-gray-600">Process guest check-outs and finalize bills.</p>
        </Link>

        <Link href="/staff/reservations" className="p-4 border rounded hover:shadow">
          <h3 className="font-semibold">Today's Arrivals</h3>
          <p className="text-sm text-gray-600">Quick view of arrivals scheduled for today.</p>
        </Link>
      </div>
    </div>
  );
}
