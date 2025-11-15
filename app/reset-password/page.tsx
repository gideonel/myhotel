'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';
import { Eye, EyeOff } from 'lucide-react';

export default function ResetPasswordPage() {
  const search = useSearchParams();
  const token = search?.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      toast.push({ type: 'error', title: 'Invalid', message: 'Reset token missing' });
      router.push('/forgot-password');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e: any) => {
    e.preventDefault();
    if (password.length < 8)
      return toast.push({
        type: 'error',
        title: 'Weak password',
        message: 'Minimum 8 characters',
      });
    if (password !== confirm)
      return toast.push({
        type: 'error',
        title: 'Mismatch',
        message: 'Passwords do not match',
      });

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (data?.error) throw new Error(data.error);
      toast.push({
        type: 'success',
        title: 'Success',
        message: 'Your password has been reset. Please login.',
      });
      router.push('/login');
    } catch (err: any) {
      toast.push({ type: 'error', title: 'Error', message: err?.message || 'Reset failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Reset Password</h1>
      <form onSubmit={submit} className="space-y-4">
        {/* Password Field */}
        <div>
          <label className="block text-sm font-medium">New password</label>
          <div className="relative mt-1">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded border px-3 py-2 pr-10 focus:ring focus:ring-amber-100 focus:border-amber-900"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Confirm Password Field */}
        <div>
          <label className="block text-sm font-medium">Confirm password</label>
          <div className="relative mt-1">
            <input
              type={showConfirm ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="block w-full rounded border px-3 py-2 pr-10 focus:ring focus:ring-amber-100 focus:border-amber-900"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-amber-900 text-white rounded hover:bg-amber-800 transition"
        >
          {loading ? 'Saving...' : 'Reset password'}
        </button>
      </form>
    </div>
  );
}
//  'use client';

// import { useState, useEffect } from 'react';
// import { useSearchParams, useRouter } from 'next/navigation';
// import { useToast } from '@/components/ui/Toast';

// export default function ResetPasswordPage() {
//   const search = useSearchParams();
//   const token = search?.get('token') || '';
//   const [password, setPassword] = useState('');
//   const [confirm, setConfirm] = useState('');
//   const [loading, setLoading] = useState(false);
//   const toast = useToast();
//   const router = useRouter();

//   useEffect(() => {
//     if (!token) {
//       toast.push({ title: 'Invalid', message: 'Reset token missing' });
//       router.push('/forgot-password');
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const submit = async (e: any) => {
//     e.preventDefault();
//     if (password.length < 8) return toast.push({ title: 'Weak password', message: 'Minimum 8 characters' });
//     if (password !== confirm) return toast.push({ title: 'Mismatch', message: 'Passwords do not match' });
//     setLoading(true);
//     try {
//       const res = await fetch('/api/auth/reset-password', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ token, password }),
//       });
//       const data = await res.json();
//       if (data?.error) throw new Error(data.error);
//       toast.push({ title: 'Success', message: 'Your password has been reset. Please login.' });
//       router.push('/login');
//     } catch (err: any) {
//       toast.push({ title: 'Error', message: err?.message || 'Reset failed' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto p-6">
//       <h1 className="text-2xl font-semibold mb-4">Reset Password</h1>
//       <form onSubmit={submit} className="space-y-4">
//         <div>
//           <label className="block text-sm font-medium">New password</label>
//           <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full rounded border px-3 py-2" required />
//         </div>
//         <div>
//           <label className="block text-sm font-medium">Confirm password</label>
//           <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-1 block w-full rounded border px-3 py-2" required />
//         </div>
//         <button type="submit" disabled={loading} className="px-4 py-2 bg-amber-900 text-white rounded">
//           {loading ? 'Saving...' : 'Reset password'}
//         </button>
//       </form>
//     </div>
//   );
// }
