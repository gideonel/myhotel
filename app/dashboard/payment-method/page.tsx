'use client';

import { useEffect, useState } from 'react';
import Spinner from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';
import Link from 'next/link';

export default function PaymentMethodsPage() {
  const [methods, setMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  useEffect(() => { fetchMethods(); }, []);

  const fetchMethods = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/payment/methods');
      const data = await res.json();
      if (res.ok) setMethods(data.methods || []);
      else push({ type: 'error', message: data?.error || 'Failed to load payment methods' });
    } catch (err) {
      console.error(err);
      push({ type: 'error', message: 'Failed to load payment methods' });
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Payment Methods</h1>

      {loading ? (
        <div className="p-6"><Spinner /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {methods.length === 0 && (
            <div className="p-6 bg-white rounded shadow text-center">
              <p className="mb-3">No saved payment methods found.</p>
              <Link href="/payment" className="inline-block bg-yellow-600 text-white px-4 py-2 rounded">Add a payment method</Link>
            </div>
          )}

          {methods.map((m) => (
            <div key={m.id} className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{(m.brand || 'Card').toUpperCase()}</div>
                  <div className="text-sm text-gray-500">•••• {m.last4}</div>
                </div>
                <div className="text-xs text-gray-400">Added {new Date(m.addedAt).toLocaleDateString()}</div>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="px-3 py-1 bg-yellow-600 text-white rounded">Set as default</button>
                <button className="px-3 py-1 bg-red-600 text-white rounded">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
