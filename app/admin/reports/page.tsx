// app/admin/reports/page.tsx
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Reservation from "@/models/Reservation";
import Room from "@/models/Room";
import AdminReportsClient from "./AdminReportsClient";

async function getRevenueStats() {
  await connectDB();

  const today = new Date();
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const thisYear = new Date(today.getFullYear(), 0, 1);

  const [
    dailyRevenue,
    monthlyRevenue,
    yearlyRevenue,
    totalReservations,
    avgOccupancyRate,
  ] = await Promise.all([
    // Daily
    Reservation.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: { $gte: new Date(today.setHours(0, 0, 0, 0)) },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    // Monthly
    Reservation.aggregate([
      {
        $match: { status: "completed", createdAt: { $gte: lastMonth } },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    // Yearly
    Reservation.aggregate([
      {
        $match: { status: "completed", createdAt: { $gte: thisYear } },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    Reservation.countDocuments({ status: "completed" }),
    Room.aggregate([
      { $match: { status: "occupied" } },
      { $group: { _id: null, count: { $sum: 1 } } },
    ]).then(async (result) => {
      const totalRooms = await Room.countDocuments();
      return ((result[0]?.count || 0) / totalRooms) * 100;
    }),
  ]);

  return {
    daily: dailyRevenue[0]?.total || 0,
    monthly: monthlyRevenue[0]?.total || 0,
    yearly: yearlyRevenue[0]?.total || 0,
    totalReservations,
    avgOccupancyRate: avgOccupancyRate.toFixed(1),
  };
}

async function RevenueStats() {
  const stats = await getRevenueStats();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Daily Revenue</h3>
        <p className="mt-2 text-3xl font-semibold text-green-600">
          ${stats.daily.toLocaleString()}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Monthly Revenue</h3>
        <p className="mt-2 text-3xl font-semibold text-green-600">
          ${stats.monthly.toLocaleString()}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Yearly Revenue</h3>
        <p className="mt-2 text-3xl font-semibold text-green-600">
          ${stats.yearly.toLocaleString()}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">Total Reservations</h3>
        <p className="mt-2 text-3xl font-semibold text-navy-blue">
          {stats.totalReservations.toLocaleString()}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-sm font-medium text-gray-500">
          Average Occupancy Rate
        </h3>
        <p className="mt-2 text-3xl font-semibold text-navy-blue">
          {stats.avgOccupancyRate}%
        </p>
      </div>
    </div>
  );
}

export default async function ReportsPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/login");

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-navy-blue">Reports & Analytics</h1>

      {/* Server-side metrics */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow p-6 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        }
      >
        <RevenueStats />
      </Suspense>

      {/* Client-side reports with filters */}
      <AdminReportsClient />
    </div>
  );
}
