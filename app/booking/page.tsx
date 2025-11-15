"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ReservationSuccessModal from "@/components/ReservationSuccessModal";
import { useSession } from "next-auth/react";

export default function BookingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const roomId = searchParams.get("roomId") || "";
  const roomType = searchParams.get("roomType") || "";
  const price = Number(searchParams.get("price")) || 0;
  const reservationId = searchParams.get("reservationId") || null;
  const arrivalDate = searchParams.get("arrivalDate") || null;
  const arrivalTime = searchParams.get("arrivalTime") || null;
  const departureDate = searchParams.get("departureDate") || null;
  const departureTime = searchParams.get("departureTime") || null;
  const guests = searchParams.get("guests") || null;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reservationData, setReservationData] = useState<any | null>(null);
  const [loadingReservation, setLoadingReservation] = useState(false);

  const [userInfo, setUserInfo] = useState({
    title: "",
    firstName: "",
    lastName: "",
    email: "",
  });

  // --- Bulk booking state ---
  const [bulk, setBulk] = useState(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [availableCount, setAvailableCount] = useState<number | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  const debounceTimer = useRef<number | null>(null);

  useEffect(() => {
    if (session?.user) {
      setUserInfo({
        title: session.user.title || "",
        firstName:
          session.user.firstName ||
          session.user.name?.split(" ")[0] ||
          "",
        lastName:
          session.user.lastName ||
          session.user.name?.split(" ")[1] ||
          "",
        email: session.user.email || "",
      });
    }
  }, [session]);

  // Fetch reservation data if reservationId exists
  useEffect(() => {
    async function fetchReservation() {
      if (!reservationId) return;
      setLoadingReservation(true);
      try {
        const res = await fetch(`/api/reservations/${reservationId}`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch reservation");
        const data = await res.json();
        setReservationData(data.reservation || null);
      } catch (err) {
        setReservationData(null);
      } finally {
        setLoadingReservation(false);
      }
    }
    fetchReservation();
  }, [reservationId]);

  // --- Check availability including for bulk booking ---
  const checkAvailability = async (start?: string, end?: string) => {
    setAvailabilityError(null);
    if (!start || !end) {
      setAvailable(null);
      return;
    }

    try {
      const res = await fetch(
        `/api/rooms/availability?roomId=${encodeURIComponent(
          roomId
        )}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setAvailabilityError(data.error || "Failed to check availability");
        setAvailable(null);
      } else {
        setAvailable(Boolean(data.available));
        if (bulk && roomType) {
          // get available count of that room type
          const resp = await fetch(`/api/rooms`);
          const all = await resp.json();
          if (resp.ok && all.rooms) {
            const roomsOfType = all.rooms.filter(
              (r: any) => r.type === roomType
            );
            setAvailableCount(roomsOfType.length);
          }
        }
      }
    } catch (err: any) {
      setAvailabilityError(err?.message || "Failed to check availability");
      setAvailable(null);
    }
  };

  async function handleSubmit(e: any) {
    e.preventDefault();
    if (!session?.user) {
      setError("You must be logged in to make a reservation.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData(e.target);
      const data: any = Object.fromEntries(formData.entries());

      if (bulk) {
        data.bulk = true;
        data.roomType = roomType;
        data.quantity = quantity;
      } else {
        data.roomId = roomId;
      }

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) {
        if (res.status === 409) {
          if (data.arrivalDate && data.departureDate) {
            await checkAvailability(data.arrivalDate, data.departureDate);
          }
          setError(
            result.error ||
              "Selected dates are no longer available. Availability refreshed."
          );
          return;
        }
        throw new Error(result.error || "Reservation failed");
      }

      if (result.reservations && Array.isArray(result.reservations)) {
        router.push("/dashboard/reservations");
      } else if (result.reservationId) {
        router.push(`/payment/${result.reservationId}`);
      } else if (result.reservation && result.reservation._id) {
        router.push(`/payment/${result.reservation._id}`);
      } else {
        router.push("/dashboard/reservations");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // --- Debounce cleanup ---
  useEffect(() => {
    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, []);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium">Please login to book a room.</p>
      </div>
    );
  }

  if (!roomId && !reservationId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F1E9] p-6">
        <h2 className="text-2xl font-semibold mb-4">No room selected</h2>
        <p className="mb-6 text-gray-700">
          Please choose a room before booking.
        </p>
        <div>
          <a
            href="/rooms"
            className="bg-[#5B2E13] text-white px-4 py-2 rounded-md"
          >
            Browse Rooms
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F1E9] py-10">
      {reservationId && reservationData && (
        <ReservationSuccessModal
          reservationId={reservationId}
          reservation={reservationData}
          initialCountdown={5}
        />
      )}
      {reservationId && loadingReservation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="bg-white p-4 rounded shadow">
            Loading confirmation…
          </div>
        </div>
      )}

      <h1 className="text-center text-3xl font-bold text-[#1A1A2E] mb-8">
        ROOM BOOKING
      </h1>

      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-8">
        {error && <p className="text-red-600 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* --- Bulk Booking Toggle --- */}
          <div className="flex items-center gap-2">
            <input
              id="bulk"
              type="checkbox"
              checked={bulk}
              onChange={(e) => setBulk(e.target.checked)}
            />
            <label htmlFor="bulk" className="text-sm">
              Book multiple rooms of this type
            </label>
          </div>

          {bulk && (
            <div className="flex gap-2 items-center">
              <label className="text-sm">Quantity</label>
              <input
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Number(e.target.value)))
                }
                className="px-2 py-1 border rounded w-24"
              />
              {availableCount !== null && (
                <span className="text-sm text-gray-600">
                  Available: {availableCount}
                </span>
              )}
            </div>
          )}

          {/* --- User Info --- */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col">
              <label className="text-black font-medium">Title</label>
              <input
                name="title"
                placeholder="Title"
                value={userInfo.title}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, title: e.target.value })
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-black font-medium">First Name</label>
              <input
                name="firstName"
                required
                value={userInfo.firstName}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, firstName: e.target.value })
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-black font-medium">Last Name</label>
              <input
                name="lastName"
                required
                value={userInfo.lastName}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, lastName: e.target.value })
                }
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-black font-medium">Email</label>
            <input
              name="email"
              type="email"
              required
              value={userInfo.email}
              onChange={(e) =>
                setUserInfo({ ...userInfo, email: e.target.value })
              }
              className="block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          {/* Room Type & Price */}
          <div className="flex flex-col md:flex-row md:gap-4">
            <input
              name="roomType"
              value={roomType}
              readOnly
              className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
            />
            <input
              name="price"
              value={String(price)}
              readOnly
              className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
            />
          </div>

          {/* Guests */}
          <div className="flex flex-col">
            <label className="text-black font-medium">Guests</label>
            <select
              name="guests"
              required
              className="block w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select guests</option>
              <option>1</option>
              <option>2</option>
              <option>3</option>
              <option>4+</option>
            </select>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col">
              <label className="text-black font-medium">Arrival Date</label>
              <input
                name="arrivalDate"
                type="date"
                required
                defaultValue={arrivalDate ?? ''}
                onChange={(e) => {
                  // read both dates from the form so availability check can run when both are present
                  const form = (e.target as HTMLInputElement).form as HTMLFormElement | null;
                  const start = e.target.value;
                  const endInput = form?.elements.namedItem('departureDate') as HTMLInputElement | null;
                  const end = endInput?.value || undefined;
                  checkAvailability(start, end);
                }}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-black font-medium">Arrival Time</label>
              <input
                name="arrivalTime"
                type="time"
                defaultValue={arrivalTime ?? ''}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-black font-medium">Departure Date</label>
              <input
                name="departureDate"
                type="date"
                required
                defaultValue={departureDate ?? ''}
                onChange={(e) => {
                  const form = (e.target as HTMLInputElement).form as HTMLFormElement | null;
                  const end = e.target.value;
                  const startInput = form?.elements.namedItem('arrivalDate') as HTMLInputElement | null;
                  const start = startInput?.value || undefined;
                  checkAvailability(start, end);
                }}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-black font-medium">Departure Time</label>
              <input
                name="departureTime"
                type="time"
                defaultValue={departureTime ?? ''}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>

          {/* Special Requests */}
          <div className="flex flex-col">
            <label className="text-black font-medium">Special Request</label>
            <textarea
              name="specialRequest"
              rows={4}
              placeholder="Add any requests (optional)"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          {/* Total */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Total</span>
              <span className="text-2xl font-bold text-[#1A1A2E]">
                $
                {bulk
                  ? (price * quantity).toFixed(2)
                  : price.toFixed(2)}
              </span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-[#5B2E13] text-white px-6 py-3 rounded-md hover:bg-[#4a240f] transition w-full"
            >
              {loading ? "Submitting..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
// "use client";

// import { useState, useEffect } from "react";
// import { useSearchParams, useRouter } from "next/navigation";
// import ReservationSuccessModal from '@/components/ReservationSuccessModal';
// import { useSession } from "next-auth/react";

// export default function BookingPage() {
//   const { data: session } = useSession();
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const roomId = searchParams.get("roomId") || "";
//   const roomType = searchParams.get("roomType") || "";
//   const price = Number(searchParams.get("price")) || 0;
//   const reservationId = searchParams.get("reservationId") || null;
//   const arrivalDate = searchParams.get("arrivalDate") || null;
//   const arrivalTime = searchParams.get("arrivalTime") || null;
//   const departureDate = searchParams.get("departureDate") || null;
//   const guests = searchParams.get("guests") || null;

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [reservationData, setReservationData] = useState<any | null>(null);
//   const [loadingReservation, setLoadingReservation] = useState(false);

//   const [userInfo, setUserInfo] = useState({
//     title: "",
//     firstName: "",
//     lastName: "",
//     email: "",
//   });

//   useEffect(() => {
//     if (session?.user) {
//       setUserInfo({
//         title: session.user.title || "",
//         firstName: session.user.firstName || session.user.name?.split(" ")[0] || "",
//         lastName: session.user.lastName || session.user.name?.split(" ")[1] || "",
//         email: session.user.email || "",
//       });
//     }
//   }, [session]);

//   useEffect(() => {
//     // if we landed with a reservationId, fetch its authoritative data so modal can show full details
//     async function fetchReservation() {
//       if (!reservationId) return;
//       setLoadingReservation(true);
//       try {
//   const res = await fetch(`/api/reservations/${reservationId}`, { credentials: 'include' });
//         if (!res.ok) throw new Error('Failed to fetch reservation');
//         const data = await res.json();
//         setReservationData(data.reservation || null);
//       } catch (err) {
//         setReservationData(null);
//       } finally {
//         setLoadingReservation(false);
//       }
//     }
//     fetchReservation();
//   }, [reservationId]);

//   async function handleSubmit(e: any) {
//     e.preventDefault();
//     if (!session?.user) {
//       setError("You must be logged in to make a reservation.");
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const formData = new FormData(e.target);
//       const data = Object.fromEntries(formData.entries());
//       data.roomId = roomId;

//       const res = await fetch("/api/reservations", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: 'include',
//         body: JSON.stringify(data),
//       });

//       const result = await res.json();
//       if (!res.ok) throw new Error(result.error || "Reservation failed");

//       const reservationId = result.reservation._id;
//       const reservedRoomId = result.reservation.room.$oid;

//       router.push(
//         `/booking/confirm?reservationId=${reservationId}&roomId=${reservedRoomId}&roomType=${roomType}&price=${price}&guests=${data.guests}&arrivalDate=${data.arrivalDate}&departureDate=${data.departureDate}&arrivalTime=${data.arrivalTime}&departureTime=${data.departureTime}&specialRequest=${data.specialRequest || "None"}`
//       );
//     } catch (err: any) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   }

//   if (!session) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <p className="text-lg font-medium">Please login to book a room.</p>
//       </div>
//     );
//   }

//   // If no roomId provided in query and no reservationId, prompt user to pick a room first
//   // Allow the page to render the success modal when a reservationId is present even if roomId is missing
//   if (!roomId && !reservationId) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F1E9] p-6">
//         <h2 className="text-2xl font-semibold mb-4">No room selected</h2>
//         <p className="mb-6 text-gray-700">Please choose a room before booking.</p>
//         <div>
//           <a href="/rooms" className="bg-[#5B2E13] text-white px-4 py-2 rounded-md">Browse Rooms</a>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#F7F1E9] py-10">
//       {reservationId && reservationData && (
//         <ReservationSuccessModal
//           reservationId={reservationId}
//           reservation={reservationData}
//           initialCountdown={5}
//         />
//       )}
//       {reservationId && loadingReservation && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center">
//           <div className="bg-white p-4 rounded shadow">Loading confirmation…</div>
//         </div>
//       )}
//       <h1 className="text-center text-3xl font-bold text-[#1A1A2E] mb-8">
//         ROOM BOOKING
//       </h1>

//       <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-8">
//         {error && <p className="text-red-600 mb-4">{error}</p>}
//         <p className="mb-6 text-lg font-medium text-gray-700">
//           Complete your reservation below
//         </p>

//         <form onSubmit={handleSubmit} className="space-y-6">
//           {/* Personal Info */}
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//             <div className="flex flex-col">
//               <label className="text-black font-medium">Title</label>
//               <input
//                 name="title"
//                 placeholder="Title"
//                 value={userInfo.title}
//                 onChange={(e) => setUserInfo({ ...userInfo, title: e.target.value })}
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label className="text-black font-medium">First Name</label>
//               <input
//                 name="firstName"
//                 placeholder="First Name"
//                 required
//                 value={userInfo.firstName}
//                 onChange={(e) => setUserInfo({ ...userInfo, firstName: e.target.value })}
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label className="text-black font-medium">Last Name</label>
//               <input
//                 name="lastName"
//                 placeholder="Last Name"
//                 required
//                 value={userInfo.lastName}
//                 onChange={(e) => setUserInfo({ ...userInfo, lastName: e.target.value })}
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//           </div>

//           <div className="flex flex-col">
//             <label className="text-black font-medium">Email Address</label>
//             <input
//               name="email"
//               type="email"
//               placeholder="Email Address"
//               required
//               value={userInfo.email}
//               onChange={(e) => setUserInfo({ ...userInfo, email: e.target.value })}
//               className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//             />
//           </div>

//           {/* Room Type & Price */}
//           <div className="flex flex-col md:flex-row md:gap-4">
//             <input
//               name="roomType"
//               value={roomType}
//               readOnly
//               className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-black cursor-not-allowed focus:outline-none mb-4 md:mb-0"
//             />
//             <input
//               name="price"
//               value={String(price)}
//               readOnly
//               className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-black cursor-not-allowed focus:outline-none"
//             />
//           </div>

//           {/* Guests */}
//           <div className="flex flex-col">
//             <label className="text-black font-medium">Number of Guests</label>
//             <select
//               name="guests"
//               required
//               className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//             >
//               <option value="">Select number of guests</option>
//               <option>1</option>
//               <option>2</option>
//               <option>3</option>
//               <option>4+</option>
//             </select>
//           </div>

//           {/* Discount Groups */}
//           <div className="flex flex-col">
//             <label className="text-black font-medium">Discount Category</label>
//             <select
//               name="discountGroup"
//               className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//             >
//               <option value="">Select Discount Category</option>
//               <option value="5-10">5 - 10 guests (10%)</option>
//               <option value="11-25">11 - 25 guests (12%)</option>
//               <option value="26+">26+ guests</option>
//             </select>
//           </div>

//           {/* Dates */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="flex flex-col">
//               <label className="text-black font-medium">Arrival Date</label>
//               <input
//                 name="arrivalDate"
//                 type="date"
//                 required
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label className="text-black font-medium">Arrival Time</label>
//               <input
//                 name="arrivalTime"
//                 type="time"
//                 required
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label className="text-black font-medium">Departure Date</label>
//               <input
//                 name="departureDate"
//                 type="date"
//                 required
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//             <div className="flex flex-col">
//               <label className="text-black font-medium">Departure Time</label>
//               <input
//                 name="departureTime"
//                 type="time"
//                 required
//                 className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//               />
//             </div>
//           </div>

//           {/* Special Request */}
//           <div className="flex flex-col">
//             <label className="text-black font-medium">Special Request</label>
//             <textarea
//               name="specialRequest"
//               rows={4}
//               placeholder="Add special request (optional)"
//               className="block w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-black placeholder-gray-400 focus:border-black focus:outline-none"
//             />
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className="bg-[#5B2E13] text-white px-6 py-3 rounded-md hover:bg-[#4a240f] transition"
//           >
//             {loading ? "Submitting..." : "Confirm Booking"}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }
