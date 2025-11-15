'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import PaymentForm from '@/components/PaymentForm';
import Spinner from '@/components/ui/Spinner';
import Image from 'next/image';

export default function PaymentPage({ 
  params: { reservationId } 
}: { 
  params: { reservationId: string } 
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState(0);
  const [reservation, setReservation] = useState<any>(null);
  const [error, setError] = useState('');
  const [selectedCard, setSelectedCard] = useState('');

  // Fetch reservation to get payment amount and user info
  useEffect(() => {
    const fetchReservation = async () => {
      try {
        const res = await fetch(`/api/reservations/${reservationId}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || 'Failed to fetch reservation');

        setReservation(data.reservation);
        setAmount(data.reservation.totalPrice || data.reservation.amount || 0);
        setLoading(false);
      } catch (err: any) {
        console.error(err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchReservation();
  }, [reservationId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner />
        <p className="ml-2 text-gray-600">Loading payment details...</p>
      </div>
    );
  }

  if (error || !reservation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-red-600">{error || 'Reservation not found'}</p>
      </div>
    );
  }

  const paymentCards = [
    { id: 'card1', label: 'Visa', image: '/visa.png' },
    { id: 'card2', label: 'MasterCard', image: '/mastercard.png' },
    { id: 'card3', label: 'Amex', image: '/amex.png' },
    { id: 'card4', label: 'Discover', image: '/discover.png' },
  ];

  const paymentMethods = [
    '/paystack.png',
    '/flutterwave.png',
    '/paypal.png',
    '/stripe.png',
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-6">
        {/* Reservation Info */}
        <div className="bg-white p-6 rounded-xl shadow border border-gray-200 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Reservation Summary</h2>
          <p><strong>Name:</strong> {reservation.user.firstName} {reservation.user.lastName}</p>
          <p><strong>Email:</strong> {reservation.user.email}</p>
          <p><strong>Room:</strong> {reservation.room.type}</p>
          <p><strong>Total:</strong> ${amount.toFixed(2)}</p>
        </div>

        {/* Payment Cards Selection */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {paymentCards.map(card => (
            <label
              key={card.id}
              className={`cursor-pointer border rounded-xl p-4 flex flex-col items-center justify-center
                ${selectedCard === card.id ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white'}
              `}
            >
              <input
                type="radio"
                name="paymentCard"
                value={card.id}
                className="hidden"
                checked={selectedCard === card.id}
                onChange={() => setSelectedCard(card.id)}
              />
              <Image src={card.image} alt={card.label} width={64} height={64} className="mb-2" />
              <span className="font-medium">{card.label}</span>
            </label>
          ))}
        </div>

        {/* Payment Methods */}
        <div className="flex justify-between mb-8">
          {paymentMethods.map((method, idx) => (
            <Image key={idx} src={method} alt={`Method ${idx}`} width={96} height={64} className="object-contain" />
          ))}
        </div>

        {/* Payment Form */}
        <PaymentForm reservationId={reservationId} amount={amount} />
      </div>
    </div>
  );
}

// 'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import Spinner from '@/components/ui/Spinner';

// export default function PaymentPage({ 
//   params: { reservationId } 
// }: { 
//   params: { reservationId: string } 
// }) {
//   const router = useRouter();

//   useEffect(() => {
//     const initiatePayment = async () => {
//       try {
//         const response = await fetch('/api/payment/create-checkout-session', {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             reservationId,
//           }),
//         });

//         const data = await response.json();

//         if (!response.ok) {
//           throw new Error(data.error || 'Payment initialization failed');
//         }

//         // Redirect to Paystack checkout URL
//         window.location.href = data.paymentUrl;
//       } catch (error) {
//         console.error('Payment error:', error);
//         // Redirect to error page
//         router.push('/payment/error');
//       }
//     };

//     initiatePayment();
//   }, [reservationId, router]);

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <div className="max-w-md w-full p-6">
//         <div className="text-center">
//           <h2 className="text-2xl font-semibold text-navy-blue mb-2">
//             Redirecting to Payment...
//           </h2>
//           <p className="text-gray-600">
//             Please wait while we redirect you to our secure payment gateway.
//           </p>
//           <div className="mt-4">
//             <Spinner className="mx-auto" />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }