'use client';

import { useEffect, useState } from 'react';

export default function UserReservationsPage() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/reservations/user');
      const data = await res.json();
      if (data?.reservations) setReservations(data.reservations);
    } catch (error) {
      console.error('Failed to fetch reservations', error);
    } finally {
      setLoading(false);
    }
  };

  const cancelReservation = async (id: string) => {
    if (!confirm('Cancel this reservation?')) return;
    try {
      const res = await fetch(`/api/reservations/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data?.success) fetchReservations();
    } catch (error) {
      console.error('Failed to cancel reservation', error);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Reservations</h1>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={5} className="p-6 text-center">Loading...</td></tr>
            ) : reservations.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center">No reservations found</td></tr>
            ) : (
              reservations.map((r) => (
                <tr key={r._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{r.bookingReference}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{r.room?.type} — ₦{r.totalPrice}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(r.checkIn).toLocaleDateString()} - {new Date(r.checkOut).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{r.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {r.status !== 'checked-in' && r.status !== 'cancelled' && (
                        <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => cancelReservation(r._id)}>Cancel</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
