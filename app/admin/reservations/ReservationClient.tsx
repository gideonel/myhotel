"use client";

import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

interface Reservation {
  _id: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  room: {
    roomNumber: string;
    type: string;
  };
  checkIn: string;
  checkOut: string;
  status: string;
  totalPrice: number;
}

export default function ReservationsClient() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/reservations', { credentials: 'include' });
      const data = await res.json();
      if (data?.reservations) setReservations(data.reservations);
    } catch (error) {
      console.error('Failed to fetch reservations', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await fetch('/api/admin/reservations', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationId: id, status }),
      });
      fetchReservations();
    } catch (error) {
      console.error('Failed to update reservation status', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-navy-blue">Reservations</h1>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guest</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-in</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-out</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan={6} className="p-6 text-center">Loading...</td></tr>
            ) : reservations.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center">No reservations found</td></tr>
            ) : (
              reservations.map((r) => (
                <tr key={r._id}>
                  <td className="px-6 py-4 whitespace-nowrap">{r.user?.firstName} {r.user?.lastName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{r.room?.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(r.checkIn).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{new Date(r.checkOut).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{r.status}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => handleStatusChange(r._id, 'checked-in')}>Check In</button>
                      <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={() => handleStatusChange(r._id, 'checked-out')}>Check Out</button>
                      <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => { setSelectedReservation(r); setIsModalOpen(true); }}>View</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Reservation Details">
        {selectedReservation ? (
          <div>
            <p className="font-medium">{selectedReservation.user.firstName} {selectedReservation.user.lastName}</p>
            <p>{selectedReservation.user.email}</p>
            <p>Room: {selectedReservation.room.type} ({selectedReservation.room.roomNumber})</p>
            <p>From: {new Date(selectedReservation.checkIn).toLocaleDateString()}</p>
            <p>To: {new Date(selectedReservation.checkOut).toLocaleDateString()}</p>
            <p>Total: ${selectedReservation.totalPrice}</p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
