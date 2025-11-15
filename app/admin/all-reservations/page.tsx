"use client";
import { useEffect, useState } from "react";
import { useToast } from '@/components/ui/Toast';
import Spinner from "@/components/ui/Spinner";

type Reservation = any;

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Reservation | null>(null);
  const [actionProcessing, setActionProcessing] = useState(false);
  const [error, setError] = useState("");
  const { push } = useToast();

  const loadReservations = async () => {
    setLoading(true);
    try {
  const res = await fetch("/api/admin/reservations", { credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load reservations");
      setReservations(data.reservations || []);
    } catch (err: any) {
      setError(err.message || "Error fetching reservations");
    } finally {
      setLoading(false);
    }
      };

  useEffect(() => {
    loadReservations();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    setActionProcessing(true);
    try {
      const res = await fetch("/api/admin/reservations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
          credentials: 'include',
          body: JSON.stringify({ reservationId: id, status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");
      setSelected(null);
      loadReservations();
    } catch (err: any) {
      push({ type: 'error', message: err.message || "Action failed" });
    } finally {
      setActionProcessing(false);
    }
  };

  const deleteReservation = async (id: string) => {
    if (!confirm("Delete reservation permanently?")) return;
    try {
      const res = await fetch("/api/admin/reservations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
          credentials: 'include',
          body: JSON.stringify({ reservationId: id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete reservation");
      setSelected(null);
      loadReservations();
    } catch (err: any) {
      push({ type: 'error', message: err.message || "Delete failed" });
    }
  };

  if (loading)
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner /> <span className="ml-2">Loading reservations...</span>
      </div>
    );

  if (error)
    return (
      <div className="flex h-screen items-center justify-center text-red-600">
        {error}
      </div>
    );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Admin — Reservations</h1>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                  No reservations found
                </td>
              </tr>
            )}
            {reservations.map((r, idx) => (
              <tr key={r._id} className="border-t">
                <td className="px-4 py-3">{idx + 1}</td>
                <td className="px-4 py-3">
                  {r.user.firstName} {r.user.lastName}
                  <br />
                  {r.user.email}
                </td>
                <td className="px-4 py-3">{r.room.type}</td>
                <td className="px-4 py-3">
                  {new Date(r.checkIn).toLocaleDateString()} →{" "}
                  {new Date(r.checkOut).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">${r.totalPrice}</td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3">
                  <button
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                    onClick={() => setSelected(r)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg p-6 rounded shadow-lg">
            <h2 className="text-lg font-semibold mb-3">Reservation Details</h2>

            <p>
              <strong>Guest:</strong> {selected.user.firstName} {selected.user.lastName}
            </p>
            <p>
              <strong>Email:</strong> {selected.user.email}
            </p>
            <p>
              <strong>Room:</strong> {selected.room.type}
            </p>
            <p>
              <strong>Total Price:</strong> ${selected.totalPrice}
            </p>
            <p>
              <strong>Status:</strong> {selected.status}
            </p>
            <p>
              <strong>Check-In:</strong> {new Date(selected.checkIn).toLocaleString()}
            </p>
            <p>
              <strong>Check-Out:</strong> {new Date(selected.checkOut).toLocaleString()}
            </p>

            <div className="mt-4 flex gap-2 justify-end">
              {selected.status !== "approved" && (
                <button
                  disabled={actionProcessing}
                  onClick={() => updateStatus(selected._id, "approved")}
                  className="bg-green-600 text-white px-3 py-2 rounded"
                >
                  Approve
                </button>
              )}
              {selected.status !== "rejected" && (
                <button
                  disabled={actionProcessing}
                  onClick={() => updateStatus(selected._id, "rejected")}
                  className="bg-red-600 text-white px-3 py-2 rounded"
                >
                  Reject
                </button>
              )}
              <button
                disabled={actionProcessing}
                onClick={() => deleteReservation(selected._id)}
                className="bg-red-800 text-white px-3 py-2 rounded"
              >
                Delete
              </button>
              <button
                onClick={() => setSelected(null)}
                className="bg-gray-200 px-3 py-2 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
