"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ModifyBookingPage() {
  const params = useSearchParams();
  const router = useRouter();

  const reservationId = params.get("reservationId");

  // ✅ Store roomId from API instead of relying on query
  const [roomId, setRoomId] = useState("");

  // Form state
  const [userInfo, setUserInfo] = useState({
    title: "",
    firstName: "",
    lastName: "",
    email: "",
  });
  const [roomType, setRoomType] = useState("");
  const [price, setPrice] = useState(0);
  const [guests, setGuests] = useState("");
  const [discountGroup, setDiscountGroup] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch reservation details
  useEffect(() => {
    async function loadReservation() {
      if (!reservationId) return;
      try {
        const res = await fetch(`/api/reservations/${reservationId}`);
        const data = await res.json();
        const r = data.reservation;

        // ✅ Get roomId from reservation
        setRoomId(r.room._id);

        // Populate form
        setUserInfo({
          title: r.title || "",
          firstName: r.firstName || "",
          lastName: r.lastName || "",
          email: r.email || "",
        });

        setRoomType(r.room.type || "");
        setPrice(r.room.price || 0);
        setGuests(r.guests || "");
        setDiscountGroup(r.discountGroup || "");
        setArrivalDate(r.arrivalDate?.split("T")[0] || "");
        setArrivalTime(r.arrivalTime || "");
        setDepartureDate(r.departureDate?.split("T")[0] || "");
        setDepartureTime(r.departureTime || "");
        setSpecialRequest(r.specialRequest || "");
      } catch (err) {
        console.error(err);
        setError("Failed to load reservation data.");
      }
    }
    loadReservation();
  }, [reservationId]);

  // Handle update
  async function handleModify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId, // ✅ from API
          title: userInfo.title,
          firstName: userInfo.firstName,
          lastName: userInfo.lastName,
          email: userInfo.email,
          guests,
          discountGroup,
          arrivalDate,
          arrivalTime,
          departureDate,
          departureTime,
          specialRequest,
        }),
      });

      if (!response.ok) throw new Error("Failed to update reservation.");

      router.push(`/booking/confirm?reservationId=${reservationId}&roomId=${roomId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F1E9] py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white p-8 shadow rounded-xl border border-gray-200">
        <h1 className="text-2xl font-bold text-[#1A1A2E] mb-6">Modify Your Booking</h1>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        <form onSubmit={handleModify} className="space-y-5">
          {/* Personal Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={userInfo.title}
              onChange={(e) => setUserInfo({ ...userInfo, title: e.target.value })}
              className="input border border-black text-black placeholder-black focus:outline-black"
            />
            <input
              type="text"
              placeholder="First Name"
              required
              value={userInfo.firstName}
              onChange={(e) => setUserInfo({ ...userInfo, firstName: e.target.value })}
              className="input border border-black text-black placeholder-black focus:outline-black"
            />
            <input
              type="text"
              placeholder="Last Name"
              required
              value={userInfo.lastName}
              onChange={(e) => setUserInfo({ ...userInfo, lastName: e.target.value })}
              className="input border border-black text-black placeholder-black focus:outline-black"
            />
          </div>

          <input
            type="email"
            placeholder="Email"
            required
            value={userInfo.email}
            onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
            className="w-full border border-black p-2 rounded-md text-black"
          />

          {/* Room Type & Price */}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              value={roomType}
              readOnly
              className="w-full border border-black p-2 rounded-md bg-gray-200 text-black cursor-not-allowed"
            />
            <input
              type="number"
              value={price}
              readOnly
              className="w-full border border-black p-2 rounded-md bg-gray-200 text-black cursor-not-allowed"
            />
          </div>

          {/* Guests & Discount */}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              placeholder="Guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full border border-black p-2 rounded-md text-black"
            />
            <select
              value={discountGroup}
              onChange={(e) => setDiscountGroup(e.target.value)}
              className="w-full border border-black p-2 rounded-md text-black"
            >
              <option value="">Select Discount Category</option>
              <option value="5-10">5 - 10 guests (10%)</option>
              <option value="11-25">11 - 25 guests (12%)</option>
              <option value="26+">26+ guests</option>
            </select>
          </div>

          {/* Dates & Times */}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="date"
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              className="w-full border border-black p-2 rounded-md text-black"
            />
            <input
              type="time"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              className="w-full border border-black p-2 rounded-md text-black"
            />
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="w-full border border-black p-2 rounded-md text-black"
            />
            <input
              type="time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full border border-black p-2 rounded-md text-black"
            />
          </div>

          {/* Special Request */}
          <textarea
            rows={4}
            value={specialRequest}
            onChange={(e) => setSpecialRequest(e.target.value)}
            placeholder="Special Request"
            className="w-full border border-black p-2 rounded-md text-black"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5B2E13] text-white py-3 rounded-md hover:bg-[#4A240F] transition"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
