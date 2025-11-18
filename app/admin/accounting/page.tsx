"use client";
import { useEffect, useState } from "react";
import { useToast } from '@/components/ui/Toast';
import Spinner from "@/components/ui/Spinner";

type Payment = any;

export default function AdminPaymentsPage() {
  const { push } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Payment | null>(null);
  const [actionProcessing, setActionProcessing] = useState(false);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payment', { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) {
        // Surface server message when available; include status for clarity
        throw new Error(data?.error || `Failed to load payments (status ${res.status})`);
      }
      setPayments(data.payments || []);
    } catch (err: any) {
      console.error(err);
      // If unauthorized, give a clearer hint
      if (err.message && err.message.toLowerCase().includes('unauthorized')) {
        setError('Unauthorized — make sure you are signed in and have admin access.');
      } else {
        setError(err.message || 'Failed to load');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleAction = async (paymentId: string, action: 'approve' | 'reject') => {
    if (!confirm(`Are you sure you want to ${action} this payment?`)) return;
    setActionProcessing(true);
    try {
      const res = await fetch('/api/payment', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ paymentId, action })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      // Refresh list
      await fetchPayments();
      setSelected(null);
    } catch (err: any) {
      push({ type: 'error', message: err.message || 'Action failed' });
      console.error(err);
    } finally {
      setActionProcessing(false);
    }
  };

  const handleDelete = async (paymentId: string) => {
    if (!confirm('Are you sure you want to permanently delete this payment?')) return;
    setActionProcessing(true);
    try {
      const res = await fetch('/api/payment', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ paymentId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      await fetchPayments();
      setSelected(null);
    } catch (err: any) {
      push({ type: 'error', message: err.message || 'Delete failed' });
      console.error(err);
    } finally {
      setActionProcessing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner />
      <span className="ml-2">Loading payments...</span>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-red-600">{error}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Admin — Payments</h1>

        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left table-auto">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Reservation</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Card</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-6 text-center text-gray-500">No payments found</td></tr>
              )}
              {payments.map((p: Payment, idx: number) => (
                <tr key={p._id} className="border-t">
                  <td className="px-4 py-3 align-top">{idx + 1}</td>
                  {/* <td className="px-4 py-3 align-top">{p.reservation?._id || p.reservation}</td> */}
                  <td className="px-4 py-3 align-top">{p.reservation?.bookingReference || p.reservation}</td>
                  <td className="px-4 py-3 align-top">${(p.amount || 0).toFixed(2)}</td>
                  <td className="px-4 py-3 align-top">{p.method}</td>
                  <td className="px-4 py-3 align-top">{p.card ? `${p.card.brand || ''} •••• ${p.card.last4 || ''}` : '-'}</td>
                  <td className="px-4 py-3 align-top">
                    <span className={`px-2 py-1 rounded text-sm ${p.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : p.status === 'completed' || p.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelected(p)} className="text-sm px-3 py-1 rounded bg-blue-600 text-white">View</button>
                      {p.status !== 'approved' && (
                        <button disabled={actionProcessing} onClick={() => handleAction(p._id, 'approve')} className="text-sm px-3 py-1 rounded bg-green-600 text-white">Approve</button>
                      )}
                      {p.status !== 'rejected' && (
                        <button disabled={actionProcessing} onClick={() => handleAction(p._id, 'reject')} className="text-sm px-3 py-1 rounded bg-red-600 text-white">Reject</button>
                      )}
                      <button disabled={actionProcessing} onClick={() => handleDelete(p._id)} className="text-sm px-3 py-1 rounded bg-gray-600 text-white">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail drawer/modal */}
        {selected && (
          <div className="flex">
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40">
            <div className="bg-white w-full max-w-2xl rounded shadow-lg p-6 ">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Payment details</h2>
                <button onClick={() => setSelected(null)} className="text-gray-600">Close</button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div><strong>ID:</strong> {selected._id}</div>
                <div><strong>Reservation:</strong> {selected.reservation?.bookingReference || selected.reservation}</div>
                <div><strong>Amount:</strong> ${Number(selected.amount || 0).toFixed(2)}</div>
                <div><strong>Status:</strong> {selected.status}</div>
                <div><strong>Method:</strong> {selected.method}</div>
                <div><strong>Card:</strong> {selected.card ? `${selected.card.brand} •••• ${selected.card.last4} (exp ${selected.card.expiryMonth}/${selected.card.expiryYear})` : 'N/A'}</div>
                <div><strong>Created:</strong> {new Date(selected.createdAt || Date.now()).toLocaleString()}</div>
                <div className="mt-3">
                  <strong>Raw (for admin):</strong>
                  <pre className="bg-gray-100 p-3 rounded max-h-52 overflow-auto text-xs">{JSON.stringify(selected, null, 2)}</pre>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                {selected.status !== 'approved' && <button disabled={actionProcessing} onClick={() => handleAction(selected._id, 'approve')} className="px-4 py-2 bg-green-600 text-white rounded">Approve</button>}
                {selected.status !== 'rejected' && <button disabled={actionProcessing} onClick={() => handleAction(selected._id, 'reject')} className="px-4 py-2 bg-red-600 text-white rounded">Reject</button>}
                <button onClick={() => setSelected(null)} className="px-4 py-2 bg-gray-200 rounded">Close</button>
              </div>
            </div>
          </div>
          </div>
        )}

      </div>
    </div>
  );
}
