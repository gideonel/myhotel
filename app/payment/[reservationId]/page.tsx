"use client";
import { useState, useEffect } from "react";
import { useToast } from '@/components/ui/Toast';
import { useRouter } from "next/navigation";
import Spinner from "@/components/ui/Spinner";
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
  const [processing, setProcessing] = useState(false);
  const { push } = useToast();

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
    { id: 'paypal1', label: 'Paypal ending 7789', image: '/icons/paypal.png', expiry: '04/2026' },
    { id: 'paypal2', label: 'Paypal ending 2725', image: '/icons/paypal.png', expiry: '04/2026' },
    { id: 'mc', label: 'Mastercard ending 6363', image: '/icons/mastercard.png', expiry: '12/2025' },
  ];

  const paymentMethods = ['/icons/mastercard.png', '/icons/visa.png', '/icons/paypal.png', '/icons/interac.png'];

  return (
    <div className="min-h-screen bg-[#fbf5f0] pb-12">
      {/* Hero */}
      <div className="relative h-36 bg-cover bg-center flex items-center justify-center" style={{ backgroundImage: "url('/images/hero.jpg')" }}>
        <div className="bg-[#0b2750] px-6 py-2 rounded-md shadow-md">
          <h1 className="text-white text-2xl font-semibold">Confirm Reservation</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-10">
        <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>

            {/* Saved Cards and rules (stacked) */}
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-3">
                <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                  <h3 className="font-medium mb-3">Saved Card</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {paymentCards.map((card) => (
                        <label key={card.id} className={`flex items-center justify-between p-3 border rounded-lg ${selectedCard === card.id ? 'border-[#2b4f7e] bg-white' : 'border-gray-200 bg-white'}`}>
                          <div className="flex items-center space-x-3">
                            <Image src={card.image} alt={`${card.label} logo`} width={40} height={32} className="object-contain" />
                            <div>
                              <div className="text-sm font-medium">{card.label}</div>
                              <div className="text-xs text-gray-500">Expiry {card.expiry}</div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <input type="radio" name="saved" value={card.id} checked={selectedCard === card.id} onChange={() => setSelectedCard(card.id)} className="hidden" />
                            <div className={`w-4 h-4 rounded-full border ${selectedCard === card.id ? 'bg-[#2b4f7e] border-[#2b4f7e]' : 'bg-white'}`} />
                          </div>
                        </label>
                      ))}

                    <label className="flex items-center justify-between p-3 border border-dashed rounded-lg text-gray-600">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-8 flex items-center justify-center bg-gray-100 rounded">+</div>
                        <div>Add New Payment Method</div>
                      </div>
                      <input type="radio" name="saved" value="new" checked={selectedCard === 'new'} onChange={() => setSelectedCard('new')} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-white border border-gray-100 rounded-lg p-4">
                  <h3 className="font-medium mb-2">Simple Rules to earn rewards</h3>
                  <p className="text-sm text-gray-600">Royal hotel recognizes great guests. Therefore, while we strive to deliver top class services to guests, we ask every guest to remember a few simple tips that makes a great guest:</p>
                  <ul className="list-disc ml-5 text-sm text-gray-600 mt-2 space-y-1">
                    <li>Follow the facility rules</li>
                    <li>Treat rooms and amenities with care like yours</li>
                    <li>A nice disposition to staff members is reciprocated to the max</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Card logos */}
            <div className="flex items-center justify-center gap-6 my-6">
              {paymentMethods.map((m, i) => (
                <Image key={i} src={m} alt={`method-${i}`} width={48} height={24} className="object-contain" />
              ))}
            </div>

            {/* Price summary (including discount if any) */}
            <div className="max-w-md mx-auto bg-[#fff6ee] border border-gray-200 rounded-lg p-4 mb-6 text-sm text-gray-800">
              <div className="flex justify-between">
                <span>Original</span>
                <span>{reservation.originalPrice ? `$${reservation.originalPrice.toFixed(2)}` : `$${(reservation.totalPrice || amount).toFixed(2)}`}</span>
              </div>
              {reservation.discountAmount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount</span>
                  <span>- ${reservation.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold mt-2">
                <span>Payable</span>
                <span>${(reservation.totalPrice || amount).toFixed(2)}</span>
              </div>
            </div>

            {/* Card Details Form */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              setProcessing(true);
              try {
                const fd = new FormData(e.currentTarget as HTMLFormElement);
                const payload = {
                  reservationId,
                  amount,
                  // server expects `cardDetails` (cardNumber key)
                  cardDetails: {
                    cardNumber: fd.get('cardNumber'),
                    expiryMonth: fd.get('expiryMonth'),
                    expiryYear: fd.get('expiryYear'),
                    cvc: fd.get('cvc'),
                    name: fd.get('name')
                  },
                  billing: {
                    country: fd.get('country'),
                    address: fd.get('address'),
                    city: fd.get('city'),
                    postal: fd.get('postal')
                  },
                  contact: {
                    email: fd.get('email'),
                    phone: fd.get('phone')
                  }
                };

                const res = await fetch('/api/payment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                const data = await res.json();
                if (res.ok) {
                  // Navigate to booking page with reservation details so the booking page shows the success modal
                  try {
                    const resv = reservation;
                    const roomIdVal = resv.room?._id || resv.room || '';
                    const roomTypeVal = resv.room?.type || '';
                    const priceVal = resv.totalPrice || amount || '';
                    const originalPriceVal = resv.originalPrice ?? '';
                    const discountAmountVal = resv.discountAmount ?? 0;
                    const guestsVal = resv.guests || '';
                    const arrivalDateVal = resv.checkIn ? new Date(resv.checkIn).toISOString().slice(0,10) : '';
                    const departureDateVal = resv.checkOut ? new Date(resv.checkOut).toISOString().slice(0,10) : '';

                    const qs = `?reservationId=${encodeURIComponent(resv._id)}&roomId=${encodeURIComponent(String(roomIdVal))}&roomType=${encodeURIComponent(String(roomTypeVal))}&price=${encodeURIComponent(String(priceVal))}&originalPrice=${encodeURIComponent(String(originalPriceVal))}&discountAmount=${encodeURIComponent(String(discountAmountVal))}&guests=${encodeURIComponent(String(guestsVal))}&arrivalDate=${encodeURIComponent(String(arrivalDateVal))}&departureDate=${encodeURIComponent(String(departureDateVal))}&arrivalTime=&departureTime=&specialRequest=${encodeURIComponent(resv.specialRequests || '')}`;

                    router.push(`/booking${qs}`);
                  } catch (err) {
                    // fallback to generic success page
                    window.location.href = `/payment/success`;
                  }
                } else {
                  push({ type: 'error', message: data.error || 'Payment failed' });
                }
              } catch (err) {
                console.error(err);
                push({ type: 'error', message: 'Payment error' });
              } finally {
                setProcessing(false);
              }
            }} className="space-y-6 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-700">Name on card</label>
                  <input name="name" required className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="text-sm text-gray-700">Card Number</label>
                  <input name="cardNumber" required placeholder="**** **** **** 0000" className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-gray-700">Card expiry</label>
                    <div className="flex items-center space-x-3 mt-2">
                      <select name="expiryMonth" required className="border border-gray-200 rounded px-2 py-2 w-1/2 bg-white">
                        <option>Month</option>
                        {[...Array(12)].map((_, i) => <option key={i} value={i+1}>{String(i+1).padStart(2,'0')}</option>)}
                      </select>
                      <select name="expiryYear" required className="border border-gray-200 rounded px-2 py-2 w-1/2 bg-white">
                        <option>Year</option>
                        {[...Array(12)].map((_, i) => <option key={i} value={new Date().getFullYear()+i}>{new Date().getFullYear()+i}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-gray-700">CVV/CVC</label>
                    <input name="cvc" required className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                  </div>
                </div>
                <div />
              </div>

              {/* Billing address */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-700">Country</label>
                  <select name="country" className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white">
                    <option>Country</option>
                    <option value="NG">Nigeria</option>
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-gray-700">Address</label>
                  <input name="address" className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="text-sm text-gray-700">City</label>
                  <input name="city" className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="text-sm text-gray-700">Post code</label>
                  <input name="postal" className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
              </div>

              {/* Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-700">Email</label>
                  <input name="email" defaultValue={reservation.user.email} required className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="text-sm text-gray-700">Phone number</label>
                  <input name="phone" defaultValue={reservation.user.phone || ''} className="w-full mt-2 border border-gray-200 rounded px-3 py-2 bg-white" />
                </div>
              </div>

              <div className="flex justify-center">
                <button type="submit" disabled={processing} className="bg-[#4b2016] text-white px-6 py-2 rounded shadow-md hover:brightness-95">
                  {processing ? 'Processing...' : 'PAY NOW'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

