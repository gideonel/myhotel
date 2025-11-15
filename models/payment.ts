import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  reservation: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true },
  amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'approved', 'rejected'],
    default: 'pending'
  },
  method: { type: String, enum: ['card', 'wallet', 'bank'], default: 'card' },
  // Minimal non-sensitive card info for admin/manual reconciliation.
  // Do NOT store full PAN or CVC in production. Keep only last4/brand and expiry.
  card: {
    last4: String,
    brand: String,
    expiryMonth: String,
    expiryYear: String
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

function _getPaymentModel() {
  if (mongoose.models && mongoose.models['Payment']) return mongoose.models['Payment'];
  try {
    return mongoose.model('Payment');
  } catch (e) {
    return mongoose.model('Payment', paymentSchema);
  }
}

const Payment = mongoose.models['Payment'] || mongoose.model('Payment', paymentSchema);

export default Payment;
