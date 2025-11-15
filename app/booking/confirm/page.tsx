"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useToast } from '@/components/ui/Toast';
import Image from "next/image";
import { useMemo, useEffect, useState } from "react";
import { getImageSrc } from '@/lib/getImageSrc';

export default function ConfirmBookingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { push } = useToast();

  const roomType = params.get("roomType") || "Room";
  const price = Number(params.get("price")) || 0;
  const originalPriceParam = params.get("originalPrice");
  const discountAmountParam = params.get("discountAmount");
  const originalPrice = originalPriceParam ? Number(originalPriceParam) : undefined;
  const discountAmount = discountAmountParam ? Number(discountAmountParam) : 0;
  const guests = params.get("guests") || "1";
  const arrivalDate = params.get("arrivalDate") || "";
  const departureDate = params.get("departureDate") || "";
  const arrivalTime = params.get("arrivalTime") || "";
  const departureTime = params.get("departureTime") || "";
  const specialRequest = params.get("specialRequest") || "None";

  const reservationId = params.get("reservationId");
  const roomId = params.get("roomId");
  
  const [roomImages, setRoomImages] = useState<string[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);

  // Fetch and normalize room images
  useEffect(() => {
    async function loadRoomImages() {
      if (!roomId) return;
      setLoadingImages(true);
      try {
        const res = await fetch(`/api/rooms/${roomId}`);
        if (res.ok) {
          const data = await res.json();
          const imgs = (data.room?.images || []).map((img: string) => getImageSrc(img));
          setRoomImages(imgs);
        }
      } catch (err) {
        console.error('Failed to load room images:', err);
      } finally {
        setLoadingImages(false);
      }
    }
    loadRoomImages();
  }, [roomId]);

  // Calculate nights
  const nights = useMemo(() => {
    const start = new Date(arrivalDate);
    const end = new Date(departureDate);
    const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 1;
  }, [arrivalDate, departureDate]);

  // If originalPrice provided by upstream flow, use it as room subtotal (pre-tax/pre-service)
  const subtotal = typeof originalPrice === 'number' ? originalPrice : nights * price;
  const adjusted = Math.max(0, subtotal - (discountAmount || 0));
  const tax = adjusted * 0.12;
  const service = 5.60;
  const total = adjusted + tax + service;

  return (
    <div className="min-h-screen bg-[#F7F1E9] py-10">
      <h1 className="text-center text-3xl font-bold text-[#1A1A2E] mb-8">
        Booking Summary
      </h1>

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 px-6">
        {/* Left Card */}
        <div className="bg-white shadow rounded-xl p-6 border border-gray-200">
          {/* Room Image */}
          <div className="relative w-full h-56 rounded-md mb-4 overflow-hidden bg-gray-200">
            {loadingImages ? (
              <div className="flex items-center justify-center h-full text-gray-500">Loading image...</div>
            ) : roomImages.length > 0 ? (
              (() => {
                const src = roomImages[0];
                const useUnoptimized = src.startsWith('data:') || src.startsWith('blob:');
                return (
                  <Image
                    src={src}
                    alt={roomType}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    {...(useUnoptimized ? { unoptimized: true, loader: () => src } : {})}
                  />
                );
              })()
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">No image available</div>
            )}
          </div>

          <h2 className="text-xl font-semibold text-black">{roomType}</h2>
          <p className="font-semibold text-[#5B2E13]">${price} CAD / night</p>

          <hr className="my-4" />

          <div className="text-sm space-y-2 text-gray-700">
            <p>
              <strong>Dates:</strong> {arrivalDate} → {departureDate} ({nights} nights)
            </p>
            <p>
              <strong>Check-in:</strong> {arrivalTime}
            </p>
            <p>
              <strong>Check-out:</strong> {departureTime}
            </p>
            <p>
              <strong>Guests:</strong> {guests}
            </p>
            <p>
              <strong>Special Request:</strong> {specialRequest}
            </p>
          </div>

          <hr className="my-4" />

          {/* Price Breakdown */}
          <div className="text-sm text-gray-700">
            <p>
              Room Total: <span className="float-right">${subtotal.toFixed(2)}</span>
            </p>
            {discountAmount > 0 && (
              <p className="text-green-700">
                Discount: <span className="float-right">- ${discountAmount.toFixed(2)}</span>
              </p>
            )}
            <p>
              Tax (12%): <span className="float-right">${tax.toFixed(2)}</span>
            </p>
            <p>
              Service Charge: <span className="float-right">${service.toFixed(2)}</span>
            </p>
            <hr className="my-2" />
            <p className="font-bold text-black text-base">
              Total: <span className="float-right">${total.toFixed(2)}</span>
            </p>
          </div>

          <div className="mt-6">
            <button
              onClick={() => {
                if (!reservationId || !roomId) {
                  push({ type: 'error', message: 'Reservation data missing. Start from booking page.' });
                  return;
                }
                router.push(`/booking/modify?reservationId=${reservationId}&roomId=${roomId}`); 
              }}
              className="bg-[#5B2E13] text-white px-8 py-3 rounded-md hover:bg-[#4A240F]"
            >
              Modify Booking
            </button>
          </div>
        </div>

        {/* Right Side Rules */}
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200">
          <h3 className="text-lg font-semibold mb-3">Simple Rules to Earn Rewards</h3>
          <ul className="list-disc pl-5 text-gray-700 space-y-1 text-sm">
            <li>Follow the facility rules.</li>
            <li>Treat rooms and amenities with care.</li>
            <li>Maintain a respectful attitude with staff.</li>
          </ul>
        </div>
      </div>

      {/* Bottom Buttons */}
      <div className="mt-10 text-center space-x-6">
        <button
          onClick={() => router.push("/booking/confirm/reserve")}
          className="bg-[#5B2E13] text-white px-8 py-3 rounded-md hover:bg-[#4A240F]"
        >
          Reserve Now
        </button>

        <button
          onClick={() => router.push(`/payment/${reservationId}`)}
          className="bg-[#5B2E13] text-white px-8 py-3 rounded-md hover:bg-[#4A240F]"
        >
          Make Payment
        </button>
      </div>
    </div>
  );
}
