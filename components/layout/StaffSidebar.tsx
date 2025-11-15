'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FiHome, FiCalendar, FiUsers, FiLogOut, FiUser, FiEdit } from 'react-icons/fi';
import { useSession } from 'next-auth/react';

export default function StaffSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const links = [
    { href: '/staff', label: 'Dashboard', icon: <FiHome /> },
    { href: '/staff/reservations', label: 'Reservations', icon: <FiCalendar /> },
    { href: '/staff/checkin', label: 'Check-In', icon: <FiUsers /> },
    { href: '/staff/checkout', label: 'Check-Out', icon: <FiUsers /> },
    { href: '/staff/profile', label: 'View Profile', icon: <FiUser /> },
    { href: '/staff/profile/edit-profile', label: 'Edit Profile', icon: <FiEdit /> },
  ];

  const handleLogout = () => {
    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const { signOut } = require('next-auth/react');
      signOut({ callbackUrl: '/login' });
    } catch (e) {
      router.push('/login');
    }
  };

  return (
    <aside className="w-64 min-h-screen bg-white shadow p-6">
      <div className="flex flex-col items-center mb-6">
        <div className="w-16 h-16 bg-gray-200 rounded-full mb-2"></div>
        <h3 className="font-semibold">{(session as any)?.user?.name || 'Staff'}</h3>
        <p className="text-sm text-gray-600">{(session as any)?.user?.email || ''}</p>
        <span className="text-sm text-gray-500">{(session as any)?.user?.role || 'staff'}</span>
      </div>

      <nav>
        <ul className="space-y-2">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`group flex items-center px-3 py-2 rounded-md text-gray-700 hover:bg-gray-100 ${
                  pathname === l.href ? 'bg-gray-100 font-semibold' : ''
                }`}
              >
                <span className="text-lg mr-3">{l.icon}</span>
                <span>{l.label}</span>
              </Link>
            </li>
          ))}
          <li>
            <button onClick={handleLogout} className="mt-4 w-full text-left text-red-600">
              <FiLogOut className="inline mr-2" /> Logout
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
