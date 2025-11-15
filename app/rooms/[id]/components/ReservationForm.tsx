'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface ReservationFormProps {
  roomId: string;
  price: number;
}

export default function ReservationForm({ roomId, price }: ReservationFormProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [loading, setLoading] = useState(false);
  const [reservation, setReservation] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
    specialRequests: ''
  });

  const [discountCode, setDiscountCode] = useState('');
  const [discountPreview, setDiscountPreview] = useState<{ discountAmount: number; finalPrice?: number; message?: string } | null>(null);
  const [applying, setApplying] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [error, setError] = useState('');

  const debounceTimer = useRef<number | null>(null);
  const pollTimer = useRef<number | null>(null);

  // === BULK BOOKING STATES ===
  const [bulk, setBulk] = useState(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [roomType, setRoomType] = useState<string | null>(null);
  const [availableCount, setAvailableCount] = useState<number | null>(null);

  // Fetch room type from the /api/rooms endpoint
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/rooms');
        const data = await res.json();
        if (!mounted) return;
        if (res.ok && data.rooms) {
          const room = data.rooms.find((r: any) => String(r._id) === String(roomId));
          if (room) setRoomType(room.type || null);
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, [roomId]);

  // === CHECK AVAILABILITY ===
  const checkAvailability = async (start?: string, end?: string) => {
    setAvailabilityError(null);
    if (!start || !end) {
      setAvailable(null);
      return;
    }

    try {
      const res = await fetch(`/api/rooms/availability?roomId=${encodeURIComponent(roomId)}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);
      const data = await res.json();

      if (!res.ok) {
        setAvailabilityError(data.error || 'Failed to check availability');
        setAvailable(null);
      } else {
        setAvailable(Boolean(data.available));

        // If bulk, fetch number of rooms available of this type
        if (bulk && roomType) {
          try {
            const resp = await fetch(`/api/rooms`);
            const all = await resp.json();
            if (resp.ok && all.rooms) {
              const roomsOfType = all.rooms.filter((r: any) => r.type === roomType);
              setAvailableCount(roomsOfType.length);
            }
          } catch (e) {
            setAvailableCount(null);
          }
        }
      }
    } catch (err: any) {
      setAvailabilityError(err?.message || 'Failed to check availability');
      setAvailable(null);
    }
  };

  // === POLL AVAILABILITY ===
  useEffect(() => {
    if (pollTimer.current) {
      window.clearInterval(pollTimer.current);
      pollTimer.current = null;
    }

    const { checkIn, checkOut } = reservation;
    if (checkIn && checkOut) {
      checkAvailability(checkIn, checkOut);
      pollTimer.current = window.setInterval(() => {
        checkAvailability(checkIn, checkOut);
      }, 30000);
    } else {
      setAvailable(null);
      setAvailabilityError(null);
    }

    return () => {
      if (pollTimer.current) {
        window.clearInterval(pollTimer.current);
        pollTimer.current = null;
      }
    };
  }, [reservation.checkIn, reservation.checkOut, bulk]);

  // === CALCULATE TOTAL ===
  const calculateTotal = () => {
    if (!reservation.checkIn || !reservation.checkOut) return price;

    const start = new Date(reservation.checkIn);
    const end = new Date(reservation.checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    const total = price * nights;
    return bulk ? total * quantity : total;
  };

  // === APPLY DISCOUNT ===
  const applyDiscount = async () => {
    if (!discountCode || discountCode.trim().length === 0) {
      setDiscountPreview({ discountAmount: 0, finalPrice: calculateTotal(), message: 'Enter a code' });
      return;
    }

    const original = calculateTotal();
    setApplying(true);
    setDiscountPreview(null);
    try {
      const res = await fetch(`/api/discounts?code=${encodeURIComponent(discountCode.trim())}&price=${encodeURIComponent(String(original))}`);
      const data = await res.json();
      if (!res.ok) {
        setDiscountPreview({ discountAmount: 0, finalPrice: original, message: data.error || 'Invalid code' });
      } else {
        setDiscountPreview({ discountAmount: data.discountAmount || 0, finalPrice: data.finalPrice, message: 'Code applied' });
      }
    } catch (e) {
      setDiscountPreview({ discountAmount: 0, finalPrice: original, message: 'Failed to validate code' });
    } finally {
      setApplying(false);
    }
  };
  // === HANDLE SUBMIT ===
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) {
      router.push('/login');
      return;
    }

    if (available === false) {
      setError('The room is not available for the selected dates. Please choose different dates.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const body: any = {
        ...reservation,
        discountCode: discountCode || undefined,
      };

      if (bulk) {
        body.bulk = true;
        body.roomType = roomType || undefined;
        body.quantity = quantity;
      } else {
        body.roomId = roomId;
      }

      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Failed to create reservation');

      if (data.reservations && Array.isArray(data.reservations)) {
        router.push('/dashboard/reservations');
      } else {
        router.push(`/payment/${data.reservationId || data.reservation?._id}`);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to create reservation');
    } finally {
      setLoading(false);
    }
  };
  // cleanup debounce timer when component unmounts
  useEffect(() => {
    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Bulk Booking Toggle */}
      <div className="flex items-center gap-2">
        <input id="bulk" type="checkbox" checked={bulk} onChange={(e) => setBulk(e.target.checked)} />
        <label htmlFor="bulk" className="text-sm">Book multiple rooms of this type</label>
      </div>

      {bulk && (
        <div className="flex gap-2 items-center">
          <label className="text-sm">Quantity</label>
          <input
            type="number"
            min={1}
            max={availableCount || 10}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            className="px-2 py-1 border rounded w-24"
          />
          {availableCount !== null && <span className="text-sm text-gray-600">Available: {availableCount}</span>}
        </div>
      )}

      {/* Regular Fields */}
      <Input
        type="date"
        label="Check-in Date"
        required
        value={reservation.checkIn}
        min={new Date().toISOString().split('T')[0]}
        onChange={(e) => setReservation(prev => ({ ...prev, checkIn: e.target.value }))}
      />

      <Input
        type="date"
        label="Check-out Date"
        required
        value={reservation.checkOut}
        min={reservation.checkIn || new Date().toISOString().split('T')[0]}
        onChange={(e) => setReservation(prev => ({ ...prev, checkOut: e.target.value }))}
      />

      <Input
        type="number"
        label="Number of Guests"
        required
        min={1}
        value={reservation.guests}
        onChange={(e) => setReservation(prev => ({ ...prev, guests: parseInt(e.target.value) }))}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-gold"
          rows={3}
          value={reservation.specialRequests}
          onChange={(e) => setReservation(prev => ({ ...prev, specialRequests: e.target.value }))}
        />
      </div>

      {/* Discount Code */}
      <div className="flex gap-2 items-center">
        <input
          type="text"
          placeholder="Discount code"
          value={discountCode}
          onChange={(e) => {
            const v = e.target.value;
            setDiscountCode(v);
            if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
            debounceTimer.current = window.setTimeout(() => {
              applyDiscount();
              debounceTimer.current = null;
            }, 600);
          }}
          onBlur={() => {
            if (debounceTimer.current) {
              window.clearTimeout(debounceTimer.current);
              debounceTimer.current = null;
            }
            applyDiscount();
          }}
          className="px-3 py-2 border border-gray-300 rounded-md w-full"
        />
        <button type="button" onClick={applyDiscount} disabled={applying} className="px-4 py-2 bg-navy-blue text-white rounded-md">
          {applying ? 'Checking...' : 'Apply'}
        </button>
      </div>

      {discountPreview && (
        <div className="text-sm text-gray-700">
          <p>{discountPreview.message}</p>
          <p>Discount: ${discountPreview.discountAmount?.toFixed?.(2)}</p>
          <p className="font-semibold">Payable: ${discountPreview.finalPrice?.toFixed?.(2) ?? calculateTotal()}</p>
        </div>
      )}

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-gray-600">Total</span>
          <span className="text-2xl font-bold text-navy-blue">${calculateTotal()}</span>
        </div>
        {availabilityError && <p className="text-yellow-600 text-sm mb-2">{availabilityError}</p>}
        {available === false && <p className="text-red-600 text-sm mb-2">This room is unavailable for the selected dates.</p>}
        {available === true && <p className="text-green-600 text-sm mb-2">Room looks available — we’ll verify on submit.</p>}

        <Button type="submit" className="w-full" isLoading={loading} disabled={loading || available === false}>
          {bulk ? 'Reserve Multiple Rooms' : 'Reserve Now'}
        </Button>
      </div>
    </form>
  );
}
