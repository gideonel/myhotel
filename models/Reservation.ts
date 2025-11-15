import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  originalPrice: { type: Number },
  discountCode: { type: String },
  discountAmount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentId: String,
  paymentReference: String,
  bookingReference: { type: String, required: true, unique: true },
  specialRequests: String,
  reminderSent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

function _getReservationModel() {
  if (mongoose.models && mongoose.models['Reservation']) return mongoose.models['Reservation'];
  try {
    return mongoose.model('Reservation');
  } catch (e) {
    return mongoose.model('Reservation', reservationSchema);
  }
}

const Reservation = mongoose.models['Reservation'] || mongoose.model('Reservation', reservationSchema);

export default Reservation;