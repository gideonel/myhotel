'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Eye, EyeOff } from 'lucide-react';
import Modal from '../ui/Modal';

export default function SignUpForm() {
  const { push } = useToast();

  const [form, setForm] = useState({
    title: '',
    firstName: '',
    lastName: '',
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: '',
    countryCode: '',
    phoneNumber: '',
    country: '',
    address: '',
    city: '',
    postalCode: '',
    request: '',
  });

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
const [showConfirm, setShowConfirm] = useState(false);


  // Modal states
  const [serverMessage, setServerMessage] = useState('');
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Resend email cooldown
  const [resendCooldown, setResendCooldown] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Client-side hints for password strength (match server-side policy)
  const passwordStrong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>\/?]).{8,}$/.test(form.password);

  const isFormValid =
    form.title &&
    form.firstName &&
    form.lastName &&
    form.email &&
    form.confirmEmail === form.email &&
    form.password &&
    passwordStrong &&
    form.confirmPassword === form.password &&
    form.countryCode &&
    form.phoneNumber &&
    form.country &&
    form.address &&
    form.city &&
    form.postalCode;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);

    try {
      // Payload matches Mongoose schema
      const payload = {
        title: form.title,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        confirmEmail: form.confirmEmail,
        password: form.password,
        confirmPassword: form.confirmPassword,
        countryCode: form.countryCode,
        phoneNumber: form.phoneNumber,
        country: form.country,
        address: form.address,
        city: form.city,
        postalCode: form.postalCode,
        request: form.request || '',
      };

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerMessage(data.error || 'Something went wrong');
        setIsErrorModalOpen(true);
        return;
      }

      // Success modal (registration complete + confirmation link sent)
      setServerMessage(
        `✅ Registration Complete!\n\nThank you for signing up.\n\nA confirmation email has been sent to ${form.email}.\nPlease check your email and click the activation link to activate your account.\n\nDidn't receive it? Use the button below to resend.`
      );
      setIsSuccessModalOpen(true);

      // Start resend cooldown
      setResendCooldown(60);
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (err) {
      setServerMessage(err instanceof Error ? err.message : 'Signup error');
      setIsErrorModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (resendCooldown > 0) return;

    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to resend email');

      push({ type: 'success', message: 'Confirmation email resent successfully!' });
      setResendCooldown(60);
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      push({ type: 'error', message: err instanceof Error ? err.message : 'Error resending email' });
    }
  };

  return (
    <>
      <div className="backdrop-blur-md p-6 rounded-lg max-w-2xl mx-auto text-black bg-white/30">
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          {/* Title */}
          <div className="col-span-2">
            <label className="text-sm font-medium">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>

          {/* First & Last Name */}
          <div>
            <label className="text-sm font-medium">First Name</label>
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Last Name</label>
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Confirm Email</label>
            <input
              type="email"
              name="confirmEmail"
              value={form.confirmEmail}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                className="block w-full px-3 py-2 pr-10 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-yellow-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-sm font-medium">Confirm Password</label>
            <div className="relative mt-1">
              <input
                type={showConfirm ? 'text' : 'password'}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className="block w-full px-3 py-2 pr-10 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-yellow-600"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Password Strength Info */}
          <div className="col-span-2 text-xs text-gray-700 -mt-2 mb-1">
            Password must be at least <span className="text-yellow-600">8 characters</span> and include
            <span className="ml-1 font-semibold"> a lowercase</span>,
            <span className="ml-1 font-semibold"> an uppercase</span>,
            <span className="ml-1 font-semibold"> a number</span>, and
            <span className="ml-1 font-semibold"> a special character</span>.
            <div
              className={`mt-1 text-sm ${passwordStrong ? 'text-green-700' : 'text-red-600'}`}
            >
              {passwordStrong ? 'Password strength: strong' : 'Password strength: weak'}
            </div>
          </div>

          {/* Contact */}
          <div>
            <label className="text-sm font-medium">Country/Region Code</label>
            <input
              name="countryCode"
              value={form.countryCode}
              onChange={handleChange}
              placeholder="+234"
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Phone Number</label>
            <input
              name="phoneNumber"
              value={form.phoneNumber}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">Country/Region</label>
            <input
              name="country"
              value={form.country}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium">City/Town</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Postal Code</label>
            <input
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
              required
            />
          </div>

          {/* Specific Request */}
          <div className="col-span-2">
            <label className="text-sm font-medium">Any Specific Request?</label>
            <textarea
              name="request"
              value={form.request}
              onChange={handleChange}
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-400 rounded-md bg-white text-black placeholder-gray-500 focus:outline-none focus:ring-yellow-400 focus:border-yellow-400"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!isFormValid || loading}
            className={`col-span-2 py-2 rounded-md text-sm font-medium transition
              ${isFormValid ? 'bg-yellow-700 hover:bg-yellow-800 text-white' : 'bg-gray-300 text-gray-700'}
              disabled:opacity-50`}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      </div>

      {/* Error Modal */}
      <Modal
        isOpen={isErrorModalOpen}
        onClose={() => setIsErrorModalOpen(false)}
        title="Signup Error"
      >
        <p>{serverMessage}</p>
      </Modal>

      {/* Success Modal */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Registration Complete — Confirmation Link Sent"
      >
        <div className="space-y-2">
          {serverMessage.split('\n').map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
          <button
            className={`mt-4 px-4 py-2 rounded-md text-white ${resendCooldown > 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-purple-900 hover:bg-purple-800'}`}
            onClick={handleResendEmail}
            disabled={resendCooldown > 0}
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Confirmation Email'}
          </button>
        </div>
      </Modal>
    </>
  );
}
