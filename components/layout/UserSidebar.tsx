'use client';

import Link from 'next/link';
import Image from 'next/image';
import { getImageSrc } from '@/lib/getImageSrc';
import { usePathname, useRouter } from 'next/navigation';
import { FiUser, FiEdit, FiCalendar, FiCreditCard, FiGift, FiSettings, FiLogOut } from 'react-icons/fi';
import { useSession } from 'next-auth/react';

interface SidebarProps {
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const links = [
    { label: 'View Profile', href: '/dashboard/profile', icon: <FiUser /> },
    { label: 'Edit Profile', href: '/dashboard/profile/edit-profile', icon: <FiEdit /> },
    { label: 'Reservations', href: '/dashboard/reservations', icon: <FiCalendar /> },
    { label: 'Payment Methods', href: '/dashboard/payment-method', icon: <FiCreditCard /> },
    { label: 'Exclusive Offers', href: '/dashboard/exclusive-offer', icon: <FiGift /> },
    { label: 'Settings', href: '/dashboard/settings', icon: <FiSettings /> },
  ];

  const handleLogout = () => {
    // Use NextAuth signOut where available; clear client state and redirect to login page.
    try {
      // dynamic import to avoid bundling server-only code in client (next-auth client is ok)
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const { signOut } = require('next-auth/react');
      signOut({ callbackUrl: '/login' });
    } catch (e) {
      // fallback: clear client and navigate
      router.push('/login');
    }
  };

  return (
    <aside className="w-64 bg-amber-900 shadow-md p-6 flex flex-col min-h-screen text-white">
      {/* Profile */}
      <div className="flex flex-col items-center mb-8">
        {(() => {
          const raw = user?.avatar || (session as any)?.user?.image || '/profile-placeholder.jpg';
          const src = getImageSrc(raw);
          const useUnoptimized = src.startsWith('data:') || src.startsWith('blob:');
          return (
            <Image
              src={src}
              alt="Profile"
              width={80}
              height={80}
              className="rounded-full mb-2 border-2 border-white"
              {...(useUnoptimized ? { unoptimized: true, loader: () => src } : {})}
            />
          );
        })()}
        <h2 className="font-bold text-lg">{user?.name || (session as any)?.user?.name || 'Guest'}</h2>
        <p className="text-sm text-gray-200">{user?.email || (session as any)?.user?.email || ''}</p>
        <p className="text-xs text-gray-200 mt-1">{(session as any)?.user?.role || ''}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1">
        <ul className="space-y-2">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`flex items-center gap-3 px-4 py-2 rounded hover:bg-yellow-800 ${
                  pathname === link.href ? 'bg-yellow-700' : ''
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            </li>
          ))}
          <li>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2 rounded hover:bg-red-600 text-red-100 font-medium mt-4"
            >
              <FiLogOut className="text-lg" />
              Logout
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}
