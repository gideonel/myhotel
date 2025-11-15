"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = {
  reservationId?: string | null;
  arrivalDate?: string | null;
  arrivalTime?: string | null;
  departureDate?: string | null;
  guests?: string | null;
  roomType?: string | null;
  price?: string | number | null;
  reservation?: any;
  initialCountdown?: number;
};

export default function ReservationSuccessModal({
  reservationId,
  arrivalDate,
  arrivalTime,
  departureDate,
  guests,
  roomType,
  price,
  reservation,
  initialCountdown = 5,
}: Props) {
  const router = useRouter();
  const [countdown, setCountdown] = useState<number>(initialCountdown);

  const buildRedirectUrl = useCallback(() => {
    const id = reservation?._id || reservationId;
    const roomId = reservation?.room?._id || '';
    const roomTypeVal = reservation?.room?.type || roomType || '';
    const priceVal = reservation?.totalPrice ?? price ?? '';
    const guestsVal = reservation?.guests ?? guests ?? '';
    const arrivalVal = reservation?.checkIn ? new Date(reservation.checkIn).toISOString().slice(0,10) : (arrivalDate || '');
    const departureVal = reservation?.checkOut ? new Date(reservation.checkOut).toISOString().slice(0,10) : (departureDate || '');

    const qs = id
      ? `?reservationId=${encodeURIComponent(String(id))}&roomId=${encodeURIComponent(String(roomId))}&roomType=${encodeURIComponent(roomTypeVal)}&price=${encodeURIComponent(String(priceVal))}&guests=${encodeURIComponent(String(guestsVal))}&arrivalDate=${encodeURIComponent(arrivalVal)}&departureDate=${encodeURIComponent(departureVal)}&arrivalTime=&departureTime=&specialRequest=`
      : '';

    return id ? `/booking/confirm${qs}` : '/booking';
  }, [reservationId, reservation, roomType, price, guests, arrivalDate, departureDate]);

  useEffect(() => {
    const t = setInterval(() => setCountdown((c) => c - 1), 1000);
    const redirect = setTimeout(() => {
      router.push(buildRedirectUrl());
    }, countdown * 1000);

    return () => {
      clearInterval(t);
      clearTimeout(redirect);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (countdown <= 0) router.push(buildRedirectUrl());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') router.push(buildRedirectUrl());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buildRedirectUrl]);

  const handleClose = useCallback(() => {
    router.push(buildRedirectUrl());
  }, [router, buildRedirectUrl]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-40 px-4">
      <div className="relative w-[760px] max-w-full p-6 bg-transparent">
        <div className="bg-[#fbf1e8] rounded-lg shadow-lg border border-gray-200 p-8 text-[#1f1a18]">
          <button
            aria-label="close"
            onClick={handleClose}
            className="absolute right-6 top-6 text-sm font-semibold"
          >
            ×
          </button>

          <div className="flex gap-6">
            <div className="flex-shrink-0 flex items-start">
              <div className="w-12 h-12 bg-[#fff] rounded-full flex items-center justify-center text-2xl shadow-sm">🙂</div>
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-semibold mb-2">Your payment was successful</h2>
              <p className="text-sm text-[#3b3735] mb-4">Thank you{reservation?.user?.firstName ? `, ${reservation.user.firstName}!` : (reservationId ? ', Jane Doe!' : '')} Your reservation has been confirmed</p>

              <h3 className="font-medium mb-2">Reservation Details</h3>
              <ul className="text-sm list-disc pl-5 space-y-1 mb-6">
                <li><span className="font-medium">Reference No:</span> {reservation?.bookingReference || reservationId || 'RHB020250119'}</li>
                <li><span className="font-medium">Room type:</span> {reservation?.room?.type || roomType || 'Deluxe Room | Single'}</li>
                <li><span className="font-medium">Dates:</span> {reservation?.checkIn ? `${new Date(reservation.checkIn).toLocaleDateString(undefined,{month:'long', day:'numeric'})} - ${new Date(reservation.checkOut).toLocaleDateString(undefined,{month:'long', day:'numeric'})}` : (arrivalDate ? `${arrivalDate} - ${departureDate || ''}` : 'November 3 - November 4')}</li>
                <li><span className="font-medium">Guests:</span> {reservation?.guests ?? guests ?? '2 Adults'}</li>
                {((reservation?.originalPrice ?? null) !== null) && (
                  <li><span className="font-medium">Original Price:</span> {reservation?.originalPrice ? `${reservation.originalPrice} CAD` : ''}</li>
                )}
                {(reservation?.discountAmount ?? null) !== null && (reservation?.discountAmount > 0) && (
                  <li><span className="font-medium">Discount:</span> -{reservation.discountAmount} CAD</li>
                )}
                <li><span className="font-medium">Total Paid:</span> {(reservation?.totalPrice ?? price) ? `${reservation?.totalPrice ?? price} CAD` : '$711.20 CAD'}</li>
              </ul>

              <p className="text-xs text-[#3b3735] mb-6">A copy of this transaction details has been sent to your registered [useremail] as your receipt and a confirmation sms sent to your registered phone number.</p>

              <p className="text-sm font-semibold text-center mt-6">Click to Return to your Profile</p>
            </div>

            {/* floating modify button on right */}
            <div className="flex-shrink-0 flex items-center">
              <button onClick={handleClose} className="ml-6 px-5 py-2 bg-[#5c3b2b] text-white rounded shadow-lg">Modify Reservation</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
