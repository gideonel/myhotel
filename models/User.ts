import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  // Core Info
  title: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // Contact Info
  countryCode: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  country: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  postalCode: { type: String, required: true },

  // Additional Request
  request: { type: String },

  isActive: { type: Boolean, default: false },

  // Security: failed login tracking and lockout
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },

  // Role & Auth
  role: { type: String, enum: ['user', 'staff', 'admin'], default: 'user' },
  resetPasswordToken: String,
  resetPasswordExpires: Date,

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Automatically update `updatedAt` on save
userSchema.pre('save', function (next) {
  this.updatedAt = new Date(); // wrap Date.now() in new Date()
  next();
});

function _getUserModel() {
  if (mongoose.models && mongoose.models['User']) return mongoose.models['User'];
  try {
    return mongoose.model('User');
  } catch (e) {
    return mongoose.model('User', userSchema);
  }
}

const User = mongoose.models['User'] || mongoose.model('User', userSchema);

export default User;
