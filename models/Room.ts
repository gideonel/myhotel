import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  price: { type: Number, required: true },
  capacity: { type: Number, required: true },
  amenities: [String],
  images: [String],
  description: String,
  status: { 
    type: String, 
    enum: ['available', 'occupied', 'maintenance'],
    default: 'available'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Helper to lazily resolve the model. This avoids calling mongoose.model
// at import time so test mocks can replace mongoose.model before handlers run.
function _getRoomModel() {
  if (mongoose.models && mongoose.models['Room']) return mongoose.models['Room'];
  try {
    // If model already registered, return it
    return mongoose.model('Room');
  } catch (e) {
    // Register the schema if not already registered
    return mongoose.model('Room', roomSchema);
  }
}

const Room = mongoose.models['Room'] || mongoose.model('Room', roomSchema);

export default Room;