'use client';
import { useState, useEffect, useRef } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import Modal from '../ui/Modal';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryRole = searchParams.get('role'); // admin/staff if present
  const callbackUrl = searchParams.get('callbackUrl'); // redirect after login
  const role = queryRole || 'user'; // default to customer

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverMessage, setServerMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (emailRef.current?.value) setEmail(emailRef.current.value);
    if (passwordRef.current?.value) setPassword(passwordRef.current.value);
  }, []);

  const isFormValid = email.trim() !== '' && password.trim() !== '';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email,
        password,
        role,
        redirect: false
      });

      if (result?.error) {
        setServerMessage(result.error);
        setIsModalOpen(true);
      } else {
        // Redirect using callbackUrl if available, otherwise use role-based default
        if (callbackUrl) {
          router.push(callbackUrl);
        } else if (role === 'admin') {
          router.push('/admin');
        } else if (role === 'staff') {
          router.push('/staff/checkin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch {
      setServerMessage('An unexpected error occurred.');
      setIsModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form
        className="backdrop-blur-md space-y-4 max-w-md mx-auto mt-10 p-6 bg-blue-900 rounded-lg text-white"
        onSubmit={handleSubmit}
      >
        {/* Email */}
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            ref={emailRef}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 block w-full px-3 py-2 rounded-md border border-white/40 text-white bg-white/20 placeholder-gray-200 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium">Password</label>
          <div className="relative mt-1">
            <input
              type={showPassword ? 'text' : 'password'}
              ref={passwordRef}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="block w-full px-3 py-2 pr-10 rounded-md border border-white/40 text-white bg-white/20 placeholder-gray-200 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-200 hover:text-yellow-300 transition"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isFormValid || loading}
          className={`w-full py-2 px-4 mt-2 rounded-md text-sm font-medium transition-colors ${
            isFormValid
              ? 'bg-yellow-700 hover:bg-yellow-800'
              : 'bg-gray-300 text-gray-700'
          } disabled:opacity-50`}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        {/* Links */}
        <div className="flex justify-between text-sm mt-2">
          <a href="/forgot-password" className="hover:text-yellow-300">
            Forgot Password?
          </a>
          <a href="/signup" className="hover:text-yellow-300">
            Create Account
          </a>
        </div>
      </form>

      {/* Server message modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Login Error"
      >
        <p>{serverMessage}</p>
      </Modal>
    </>
  );
}
