'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';

export default function AdminEditProfile() {
  const [form, setForm] = useState({ name: '', email: '' });
  const { push } = useToast();

  useEffect(() => {
    // fetch profile
    fetch('/api/user/profile')
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          setForm({ name: `${data.user.firstName || ''} ${data.user.lastName || ''}`.trim(), email: data.user.email || '' });
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const [firstName, ...rest] = (form.name || '').split(' ');
    const lastName = rest.join(' ');
    const res = await fetch('/api/user/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email: form.email }),
    });
    if (res.ok) {
      push({ type: 'success', message: 'Profile updated' });
    } else {
      push({ type: 'error', message: 'Failed to update profile' });
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow-md max-w-md">
      <h2 className="text-xl font-bold mb-4">Edit Admin Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium">Full name</label>
          <input name="name" value={form.name} onChange={handleChange} className="mt-1 block w-full border px-3 py-2 rounded" />
        </div>
        <div>
          <label className="block font-medium">Email</label>
          <input name="email" value={form.email} onChange={handleChange} className="mt-1 block w-full border px-3 py-2 rounded" />
        </div>
        <button type="submit" className="bg-yellow-600 text-white px-4 py-2 rounded">Save</button>
      </form>
    </div>
  );
}
