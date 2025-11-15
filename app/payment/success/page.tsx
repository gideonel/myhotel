"use client";
import { useSearchParams } from 'next/navigation';
import ReservationSuccessModal from '@/components/ReservationSuccessModal';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();

  const reservationId = searchParams?.get('reservationId');
  const arrivalDate = searchParams?.get('arrivalDate');
  const arrivalTime = searchParams?.get('arrivalTime');
  const departureDate = searchParams?.get('departureDate');
  const guests = searchParams?.get('guests');
  const roomType = searchParams?.get('roomType');
  const price = searchParams?.get('price');

  return (
    <div className="min-h-screen bg-[#fbf5f0]">
      <div className="relative h-40 bg-cover bg-center flex items-center justify-center" style={{ backgroundImage: "url('/images/hero.jpg')" }}>
        <div className="bg-[#0b2750] px-6 py-2 rounded-md shadow-md">
          <h1 className="text-white text-2xl font-semibold">Payment Successful</h1>
        </div>
      </div>

      <ReservationSuccessModal
        reservationId={reservationId}
        arrivalDate={arrivalDate}
        arrivalTime={arrivalTime}
        departureDate={departureDate}
        guests={guests}
        roomType={roomType}
        price={price}
        initialCountdown={5}
      />
    </div>
  );
}