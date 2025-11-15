 'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  FiHome,
  FiCalendar,
  FiUsers,
  FiKey,
  FiCheckSquare,
  FiBook,
  FiDollarSign,
  FiTag,
  FiAlertCircle,
  FiFileText,
  FiMessageSquare,
  FiUser,
  FiEdit,
  FiSettings,
  FiLogOut,
  FiClipboard,
} from 'react-icons/fi';

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session } = useSession();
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

  const sections = [
    {
      title: 'Daily Operations',
      items: [
        { name: 'Front Desk', icon: <FiCalendar />, href: '/admin/front-desk' },
        { name: 'Reservations', icon: <FiBook />, href: '/admin/reservations' },
        { name: 'Guests', icon: <FiUsers />, href: '/admin/guests' },
        { name: 'Manage Room', icon: <FiKey />, href: '/admin/rooms' },
         { name: 'Manage Users', icon: <FiUser />, href: '/admin/users' },
        { name: 'Todo', icon: <FiCheckSquare />, href: '/admin/todo' },
      ],
    },
    {
      title: 'Transactions',
      items: [
        { name: 'All Reservations', icon: <FiClipboard />, href: '/admin/all-reservations' },
        { name: 'Accounting', icon: <FiDollarSign />, href: '/admin/accounting' },
        { name: 'Manage Discounts', icon: <FiTag />, href: '/admin/manage-discounts' },
        { name: 'Apply Penalties', icon: <FiAlertCircle />, href: '/admin/apply-penalties' },
        { name: 'Tickets', icon: <FiFileText />, href: '/admin/tickets' },
        { name: 'Reports', icon: <FiFileText />, href: '/admin/reports' },
        { name: 'Miscellaneous', icon: <FiClipboard />, href: '/admin/miscellaneous' },
        { name: 'Staff Profile Mgt', icon: <FiUser />, href: '/admin/staff-profile' },
        { name: 'Staff Message Board', icon: <FiMessageSquare />, href: '/admin/staff-message-board' },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-amber-950 text-white flex flex-col min-h-screen p-5">
      {/* Profile Section */}
      <div className="flex flex-col items-center text-center mb-10">
        <div className="w-20 h-20 bg-gray-300 rounded-full mb-3"></div>
        <h2 className="font-semibold text-lg">{session?.user?.name || 'Admin'}</h2>
        <p className="text-sm text-yellow-100">{session?.user?.email || ''}</p>
        <span className="text-xs bg-yellow-600 text-white px-2 py-0.5 rounded mt-1">{(session as any)?.user?.role || 'admin'}</span>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto">
        <ul className="space-y-4">
          {/* Home */}
          <li>
            <Link
              href="/admin/dashboard"
              className={`flex items-center gap-3 px-3 py-2 rounded hover:bg-yellow-800 ${
                pathname === '/admin/dashboard' ? 'bg-yellow-700' : ''
              }`}
            >
              <FiHome className="text-lg" />
              <span>Home</span>
            </Link>
          </li>

          {/* Sections */}
          {sections.map((section, i) => (
            <li key={i}>
              <h4 className="uppercase text-xs text-yellow-300 font-semibold mt-4 mb-2">
                {section.title}
              </h4>
              <ul className="space-y-1 pl-3">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded hover:bg-yellow-800 ${
                        pathname === item.href ? 'bg-yellow-700' : ''
                      }`}
                    >
                      {item.icon}
                      <span className="text-sm">{item.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-5 border-t border-yellow-900">
        <ul className="space-y-2">
          <li>
            <Link
              href="/admin/profile/edit-profile"
              className={`flex items-center gap-3 px-3 py-2 rounded hover:bg-yellow-800 ${
                pathname === '/admin/profile/edit-profile' ? 'bg-yellow-700' : ''
              }`}
            >
              <FiEdit className="text-lg" />
              <span>Edit Profile</span>
            </Link>
          </li>
          <li>
            <Link
              href="/admin/settings"
              className={`flex items-center gap-3 px-3 py-2 rounded hover:bg-yellow-800 ${
                pathname === '/admin/settings' ? 'bg-yellow-700' : ''
              }`}
            >
              <FiSettings className="text-lg" />
              <span>Settings</span>
            </Link>
          </li>
          <li>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-3 py-2 rounded text-red-200 hover:bg-red-700"
            >
              <FiLogOut className="text-lg" />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>
    </aside>
  );
}
