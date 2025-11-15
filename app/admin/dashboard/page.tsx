'use client';

import { FiTrendingUp, FiPercent } from 'react-icons/fi';

export default function DashboardMain() {
  return (
    <main className="flex-1 bg-amber-50 p-8 min-h-screen text-gray-800">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-sm text-gray-500">Wednesday, October 12, 2025</p>
        </div>
        <input
          type="text"
          placeholder="Search for rooms"
          className="border rounded-lg px-4 py-2 text-sm w-64"
        />
      </div>

      {/* Overview Stats */}
      <section className="grid grid-cols-5 gap-4 mb-6">
        {[
          { label: "Today's Check-In", value: 45, change: '+2%' },
          { label: "Today's Check-Out", value: 45, change: '+23%' },
          { label: 'Total Guests', value: 95, change: '-0.5%' },
          { label: 'Total Available Room', value: 95, change: '+2%' },
          { label: 'Total Occupied Room', value: 95, change: '+23%' },
        ].map((item, i) => (
          <div key={i} className="bg-white shadow rounded-lg p-4 text-center">
            <h3 className="text-sm text-gray-500">{item.label}</h3>
            <p className="text-2xl font-bold">{item.value}</p>
            <p className="text-xs text-green-600">{item.change} from last month</p>
          </div>
        ))}
      </section>

      {/* Middle section */}
      <section className="grid grid-cols-3 gap-4 mb-6">
        {/* Room Status */}
        <div className="bg-white p-5 rounded-lg shadow col-span-1">
          <h3 className="font-semibold mb-3">Room Status</h3>
          <div className="grid grid-cols-3 gap-y-2 text-sm">
            <span className="font-medium text-gray-600">Occupied</span>
            <span>66</span>
            <span>Available: 52</span>

            <span className="font-medium text-gray-600">Clean</span>
            <span>54</span>
            <span>Available: 16</span>

            <span className="font-medium text-gray-600">Dirty</span>
            <span>12</span>
            <span>Available: 32</span>

            <span className="font-medium text-gray-600">Inspected</span>
            <span>19</span>
            <span>Available: 23</span>
          </div>
        </div>

        {/* Revenue */}
        <div className="bg-amber-900 text-white p-5 rounded-lg shadow flex flex-col justify-between">
          <div>
            <h3 className="font-semibold mb-1">Total Revenue</h3>
            <p className="text-3xl font-bold">$5.26M</p>
            <p className="text-sm mt-1">Revenue: $5,153,520</p>
          </div>
          <p className="flex items-center text-green-300 mt-3">
            <FiTrendingUp className="mr-2" /> +16.9% this month
          </p>
        </div>

        {/* Cancellation Rate */}
        <div className="bg-gray-900 text-white p-5 rounded-lg shadow flex flex-col justify-between">
          <div>
            <h3 className="font-semibold mb-1">Cancellation Rate</h3>
            <p className="text-3xl font-bold">32.6%</p>
            <p className="text-sm mt-1">Lost income: $300,000</p>
          </div>
          <p className="flex items-center text-red-400 mt-3">
            <FiPercent className="mr-2" /> +20.3% this month
          </p>
        </div>
      </section>

      {/* Bottom section */}
      <section className="grid grid-cols-2 gap-6">
        {/* Weekly Overview */}
        <div className="bg-white p-5 rounded-lg shadow">
          <h3 className="font-semibold mb-3">Weekly Overview</h3>
          <div className="h-40 flex items-end justify-between">
            {[120, 80, 200, 150, 100, 180, 160].map((val, i) => (
              <div
                key={i}
                className="bg-amber-700 rounded w-6"
                style={{ height: `${val / 2}px` }}
              ></div>
            ))}
          </div>
          <button className="mt-4 w-full bg-amber-900 text-white py-2 rounded-lg">
            Details
          </button>
        </div>

        {/* Overall Performance */}
        <div className="bg-white p-5 rounded-lg shadow flex flex-col items-center justify-center">
          <h3 className="font-semibold mb-3">Overall Performance</h3>
          <div className="relative w-40 h-40">
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 36 36">
              <path
                d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="3"
              />
              <path
                d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3"
                strokeDasharray="75, 100"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold">375</span>
              <span className="text-sm text-gray-500">Users</span>
            </div>
          </div>
          <div className="flex gap-4 mt-4 text-sm text-gray-600">
            <span>New: 4.5k</span>
            <span>Returning: 5.6k</span>
          </div>
        </div>
      </section>
    </main>
  );
}
