'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ActivateAccountPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get('email');
  const [status, setStatus] = useState('Activating...');
  const [loading, setLoading] = useState(true); // spinner state

  useEffect(() => {
    const activate = async () => {
      if (!email) {
        setStatus('Invalid activation link.');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/activate-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });

        const data = await res.json();

        if (!res.ok) {
          setStatus(data.error || 'Activation failed.');
          setLoading(false);
          return;
        }

        setStatus('✅ Account activated successfully! Redirecting to dashboard...');

        // Wait a moment so user can see the message
        setTimeout(() => {
          router.push('/login'); // replace with your dashboard route
        }, 2000);
      } catch (err) {
        setStatus(err instanceof Error ? err.message : 'Activation error.');
      } finally {
        setLoading(false);
      }
    };

    activate();
  }, [email, router]);

  return (
    <div className="max-w-xl mx-auto mt-20 p-6 bg-white rounded shadow text-center">
      <h1 className="text-xl font-bold mb-4">Account Activation</h1>
      {loading ? (
        <div className="flex flex-col items-center justify-center">
          <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
          <p>{status}</p>
        </div>
      ) : (
        <p>{status}</p>
      )}

      <style jsx>{`
        .loader {
          border-top-color: #f59e0b; /* yellow-500 */
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
