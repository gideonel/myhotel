    'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [active, setActive] = useState('profile');

  const handleLogout = () => {
    // clear auth token or session here
    router.push('/login');
  };

  return (
    <div className="flex min-h-screen bg-gray-100">    

      {/* Content */}
      <main className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-4">Welcome to your Dashboard</h1>
        <p>Select a section from the sidebar to view details.</p>
      </main>
    </div>
  );
}
