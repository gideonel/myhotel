 'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function StaffProfile() {
  const { data: session } = useSession();

  return (
    <div className="bg-white p-6 rounded shadow-md max-w-lg">
      <h2 className="text-xl font-bold mb-4">Staff Profile</h2>
      <div className="space-y-2">
        <p><strong>Name:</strong> {session?.user?.name || 'Staff'}</p>
        <p><strong>Email:</strong> {session?.user?.email || ''}</p>
        <p><strong>Role:</strong> {(session as any)?.user?.role || 'staff'}</p>
      </div>

      <div className="mt-4">
        <Link href="/staff/profile/edit-profile" className="text-yellow-600 underline">
          Edit profile
        </Link>
      </div>
    </div>
  );
}
