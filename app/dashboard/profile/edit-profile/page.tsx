'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';

export default function EditProfile() {
  const [form, setForm] = useState({ name: '', email: '', phoneNumber: '', country: '', city: '' });
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  useEffect(() => {
    let mounted = true;
    fetch('/api/user/profile')
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        const u = data.user || {};
        setForm({
          name: `${u.firstName || ''} ${u.lastName || ''}`.trim(),
          email: u.email || '',
          phoneNumber: u.phoneNumber || '',
          country: u.country || '',
          city: u.city || '',
        });
      })
      .catch((e) => {
        console.error('Failed to load profile', e);
        push({ type: 'error', message: 'Failed to load profile' });
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [push]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const [firstName, ...rest] = (form.name || '').split(' ');
    const lastName = rest.join(' ');
    const res = await fetch('/api/user/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email: form.email, phoneNumber: form.phoneNumber, country: form.country, city: form.city }),
    });
    if (res.ok) push({ type: 'success', message: 'Profile updated successfully!' });
    else push({ type: 'error', message: 'Failed to update profile' });
  };

  return (
    <div className="bg-white p-6 rounded shadow-md max-w-md">
      <h2 className="text-xl font-bold mb-4">Edit Profile</h2>
      {loading && <p>Loading...</p>}
      {!loading && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="mt-1 block w-full border px-3 py-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">Email</label>
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              className="mt-1 block w-full border px-3 py-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">Phone</label>
            <input
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              className="mt-1 block w-full border px-3 py-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">Country</label>
            <input
              name="country"
              value={form.country}
              onChange={handleChange}
              className="mt-1 block w-full border px-3 py-2 rounded"
            />
          </div>
          <div>
            <label className="block font-medium">City</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              className="mt-1 block w-full border px-3 py-2 rounded"
            />
          </div>

          <button type="submit" className="bg-yellow-600 text-white px-4 py-2 rounded">
            Save Changes
          </button>
        </form>
      )}
      {!loading && (
        <div className="mt-6 border-t pt-4">
          <h3 className="text-lg font-semibold mb-2">Change Password</h3>
          <ChangePasswordForm />
        </div>
      )}
    </div>
  );
}

function ChangePasswordForm() {
  const { push } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return push({ type: 'error', message: 'Passwords do not match' });
    setLoading(true);
    try {
      const res = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        push({ type: 'success', message: 'Password changed successfully' });
        setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      } else {
        push({ type: 'error', message: data?.error || 'Failed to change password' });
      }
    } catch (err) {
      console.error(err);
      push({ type: 'error', message: 'Failed to change password' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-md">
      <div>
        <label className="block font-medium">Current Password</label>
        <input value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} type="password" className="mt-1 block w-full border px-3 py-2 rounded" />
      </div>
      <div>
        <label className="block font-medium">New Password</label>
        <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" className="mt-1 block w-full border px-3 py-2 rounded" />
      </div>
      <div>
        <label className="block font-medium">Confirm New Password</label>
        <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type="password" className="mt-1 block w-full border px-3 py-2 rounded" />
      </div>
      <button type="submit" disabled={loading} className="bg-yellow-600 text-white px-4 py-2 rounded">
        {loading ? 'Saving...' : 'Change Password'}
      </button>
    </form>
  );
}
