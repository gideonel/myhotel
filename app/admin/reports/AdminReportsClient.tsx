"use client";

import React, { useState } from "react";

export default function AdminReportsClient() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  async function fetchReports() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const res = await fetch("/api/reports?" + params.toString(), {
        credentials: "include",
      });

      if (res.status === 401) {
        setError("Unauthorized — please sign in as an admin or staff account.");
        setData(null);
      } else {
        const json = await res.json();
        if (!res.ok) throw new Error(json?.error || "Failed to load reports");
        setData(json);
      }
    } catch (err: any) {
      console.error("Fetch reports error", err);
      setError(err.message || "Failed to fetch reports");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2 items-end mb-4">
        <div>
          <label className="block text-sm">From</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="border p-2 rounded"
          />
        </div>
        <div>
          <label className="block text-sm">To</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="border p-2 rounded"
          />
        </div>
        <div>
          <button
            onClick={fetchReports}
            disabled={loading}
            className="bg-slate-700 text-white px-4 py-2 rounded"
          >
            {loading ? "Loading…" : "Get reports"}
          </button>
        </div>
      </div>

      {error && <div className="text-red-600 mb-4">{error}</div>}

      {data ? (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-white shadow rounded p-4">
            <h2 className="text-lg font-medium">Summary</h2>
            <div className="grid grid-cols-2 gap-4 mt-3">
              <div>
                <div className="text-sm text-gray-500">Total bookings</div>
                <div className="text-2xl font-semibold">
                  {data.totalBookings ?? 0}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Revenue</div>
                <div className="text-2xl font-semibold">
                  {Number(data.revenue ?? 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Room Utilization */}
          <div className="bg-white shadow rounded p-4">
            <h2 className="text-lg font-medium">Room utilization</h2>
            <div className="mt-3 overflow-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr>
                    <th className="py-2">Room</th>
                    <th className="py-2">Revenue</th>
                    <th className="py-2">Nights</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.roomUtil || []).map((r: any) => {
                    const room = (data.rooms || []).find(
                      (x: any) => String(x._id) === String(r._id)
                    );
                    return (
                      <tr key={String(r._id)} className="border-t">
                        <td className="py-2">{room?.name ?? String(r._id)}</td>
                        <td className="py-2">
                          {Number(r.revenue ?? 0).toLocaleString()}
                        </td>
                        <td className="py-2">{r.nights ?? "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-600">
          No data yet. Choose a date range and click Get reports.
        </div>
      )}
    </div>
  );
}
