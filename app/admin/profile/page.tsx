 'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function AdminProfile() {
  const { data: session } = useSession();

  return (
    <div className="bg-white p-6 rounded shadow-md max-w-lg">
      <h2 className="text-xl font-bold mb-4">Admin Profile</h2>
      <div className="space-y-2">
        <p><strong>Name:</strong> {session?.user?.name || 'Admin'}</p>
        <p><strong>Email:</strong> {session?.user?.email || ''}</p>
        <p><strong>Role:</strong> {(session as any)?.user?.role || 'admin'}</p>
      </div>

      <div className="mt-4">
        <Link href="/admin/profile/edit-profile" className="text-yellow-600 underline">
          Edit profile
        </Link>
      </div>
    </div>
  );
}
