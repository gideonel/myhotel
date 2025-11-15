import { ReactNode } from 'react';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import StaffSidebar from '@/components/layout/StaffSidebar';

interface StaffLayoutProps {
  children: ReactNode;
}

export default async function StaffLayout({ children }: StaffLayoutProps) {
  const session = await getServerSession();
  if (!session?.user || !['staff', 'admin'].includes((session as any).user.role)) {
    redirect('/login');
  }

  const navItems = [
    { href: '/staff', label: 'Dashboard' },
    { href: '/staff/reservations', label: 'Reservations' },
    { href: '/staff/guests', label: 'Guests' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-navy-blue text-white shadow">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="text-lg font-semibold">Front Desk</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <StaffSidebar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
