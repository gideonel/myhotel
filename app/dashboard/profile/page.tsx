 'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';

type UserProfile = {
  firstName?: string;
  lastName?: string;
  email?: string;
  country?: string;
  city?: string;
  phoneNumber?: string;
};

export default function ViewProfile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  useEffect(() => {
    let mounted = true;
    fetch('/api/user/profile')
      .then((r) => r.json())
      .then((data) => {
        if (mounted) setUser(data.user || null);
      })
      .catch((err) => {
        console.error('Failed to load profile', err);
        push({ type: 'error', message: 'Failed to load profile' });
      })
      .finally(() => mounted && setLoading(false));

    return () => { mounted = false; };
  }, [push]);

  return (
    <div className="bg-white p-6 rounded shadow-md max-w-md">
      <h2 className="text-xl font-bold mb-4">Your Profile</h2>
      {loading && <p>Loading...</p>}
      {!loading && !user && <p>No profile data available.</p>}
      {user && (
        <div className="space-y-2">
          <p><strong>Name:</strong> {`${user.firstName || ''} ${user.lastName || ''}`.trim()}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phoneNumber || '—'}</p>
          <p><strong>Country:</strong> {user.country || '—'}</p>
          <p><strong>City:</strong> {user.city || '—'}</p>
        </div>
      )}
    </div>
  );
}
