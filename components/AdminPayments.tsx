'use client';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';

export default function AdminPayments() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  const fetchPayments = async () => {
    setLoading(true);
  const res = await fetch('/api/payment');
    const data = await res.json();
    if (data.success) setPayments(data.payments);
    setLoading(false);
  };

  const handleAction = async (paymentId: string, action: 'approve' | 'reject') => {
    const res = await fetch('/api/payment', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId, action })
    });
    const data = await res.json();
    if (data.success) fetchPayments();
    else push({ type: 'error', message: data.error || 'Payment action failed' });
  };

  useEffect(() => { fetchPayments(); }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">All Payments</h2>
      {loading ? <p>Loading...</p> : (
        <table className="w-full table-auto border-collapse border border-gray-300">
          <thead>
            <tr>
              <th className="border p-2">Reservation</th>
              <th className="border p-2">Amount</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="border p-2">{p.reservation?.bookingReference || '-'}</td>
                <td className="border p-2">${p.amount}</td>
                <td className="border p-2">{p.status}</td>
                <td className="border p-2 space-x-2">
                  {p.status === 'completed' && (
                    <>
                      <button onClick={() => handleAction(p._id, 'approve')} className="bg-green-600 text-white px-2 py-1 rounded">Approve</button>
                      <button onClick={() => handleAction(p._id, 'reject')} className="bg-red-600 text-white px-2 py-1 rounded">Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
