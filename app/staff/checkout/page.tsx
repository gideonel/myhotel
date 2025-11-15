"use client";
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';

export default function CheckOutPage() {
  const [reservationId, setReservationId] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { push } = useToast();

  const handleCheckOut = async () => {
    if (!reservationId) {
      push({ type: 'error', message: 'Enter reservation id' });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(reservationId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'checked-out' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      push({ type: 'success', message: 'Checked out' });
      router.refresh();
    } catch (e: any) {
      push({ type: 'error', message: e.message || 'Error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-[#F7F1E9]">
      <h1 className="text-2xl font-semibold mb-4">Front Desk — Check Out</h1>
      <div className="max-w-md bg-white p-6 rounded shadow">
        <input value={reservationId} onChange={(e) => setReservationId(e.target.value)} placeholder="Reservation ID" className="w-full border px-3 py-2 rounded mb-3" />
        <button onClick={handleCheckOut} disabled={loading} className="bg-[#5B2E13] text-white px-4 py-2 rounded">
          {loading ? 'Processing...' : 'Mark Checked-Out'}
        </button>
      </div>
    </div>
  );
}
