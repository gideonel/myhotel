 'use client';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';

interface User {
  _id: string;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({});
  const { push } = useToast();

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/users', { credentials: 'include' });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Failed to fetch users");

        setUsers(data.users);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const openModal = (user: User) => {
    setSelectedUser(user);
    setForm(user);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedUser(null);
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`/api/users/${selectedUser?._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUsers(users.map(u => (u._id === selectedUser?._id ? data.user : u)));
      closeModal();
      } catch (err: any) {
      push({ type: 'error', message: err.message || 'Failed to update user' });
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const res = await fetch(`/api/users/${selectedUser?._id}`, {
        method: "DELETE"
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUsers(users.filter(u => u._id !== selectedUser?._id));
      closeModal();
    } catch (err: any) {
      push({ type: 'error', message: err.message || 'Failed to delete user' });
    }
  };

  if (loading) return <p>Loading users...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Admin - Manage Users</h1>

      <table className="w-full table-auto border border-gray-300 rounded-lg">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Email</th>
            <th className="px-4 py-2">Phone</th>
            <th className="px-4 py-2">Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr 
              key={user._id}
              className="cursor-pointer hover:bg-gray-50"
              onClick={() => openModal(user)}
            >
              <td className="border px-4 py-2">{user.firstName} {user.lastName}</td>
              <td className="border px-4 py-2">{user.email}</td>
              <td className="border px-4 py-2">{user.phoneNumber}</td>
              <td className="border px-4 py-2">{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {modalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">Update User</h2>

            <div className="space-y-3">
              <input
                className="w-full border p-2 rounded"
                placeholder="First Name"
                value={form.firstName}
                onChange={e => setForm({ ...form, firstName: e.target.value })}
              />
              <input
                className="w-full border p-2 rounded"
                placeholder="Last Name"
                value={form.lastName}
                onChange={e => setForm({ ...form, lastName: e.target.value })}
              />
              <input
                className="w-full border p-2 rounded"
                placeholder="Email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
              <input
                className="w-full border p-2 rounded"
                placeholder="Phone"
                value={form.phoneNumber}
                onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
              />
              <select
                className="w-full border p-2 rounded"
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300" onClick={closeModal}>
                Cancel
              </button>
              <button className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600" onClick={async () => {
                if (!confirm('Reset account lock for this user?')) return;
                try {
                  const res = await fetch(`/api/users/${selectedUser._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ failedLoginAttempts: 0, lockUntil: null })
                  });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Failed');
                  setUsers(users.map(u => (u._id === selectedUser._id ? data.user : u)));
                  push({ type: 'success', message: 'Account lock reset' });
                } catch (err: any) {
                  push({ type: 'error', message: err.message || 'Failed to reset' });
                }
              }}>
                Reset Lock
              </button>
              <button className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700" onClick={handleDelete}>
                Delete
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={handleUpdate}>
                Update
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
