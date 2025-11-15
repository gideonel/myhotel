'use client';
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';

export default function PaymentForm({ reservationId, amount }: { reservationId: string, amount: number }) {
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const cardDetails = {
      cardNumber: formData.get('cardNumber'),
      expiryMonth: formData.get('expiryMonth'),
      expiryYear: formData.get('expiryYear'),
      cvc: formData.get('cvc')
    };

    const res = await fetch('/api/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reservationId, amount, cardDetails })
    });

    const data = await res.json();
    setLoading(false);
    if (data.success) push({ type: 'success', message: 'Payment Successful!' });
    else push({ type: 'error', message: data.error || 'Payment failed' });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow max-w-md mx-auto">
      <h2 className="text-xl font-semibold mb-4">Payment - ${amount}</h2>
      <input type="text" name="cardNumber" placeholder="Card Number" className="input" required />
      <div className="grid grid-cols-2 gap-4">
        <input type="text" name="expiryMonth" placeholder="MM" className="input" required />
        <input type="text" name="expiryYear" placeholder="YY" className="input" required />
      </div>
      <input type="text" name="cvc" placeholder="CVC" className="input" required />
      <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
        {loading ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
}
