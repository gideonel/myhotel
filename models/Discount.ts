import mongoose from 'mongoose';

const discountSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  type: { type: String, enum: ['percentage', 'amount'], required: true },
  value: { type: Number, required: true }, // percentage (0-100) or fixed amount
  active: { type: Boolean, default: true },
  startsAt: Date,
  endsAt: Date,
  usageLimit: Number, // optional
  usedCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

function _getDiscountModel() {
  if (mongoose.models && mongoose.models['Discount']) return mongoose.models['Discount'];
  try {
    return mongoose.model('Discount');
  } catch (e) {
    return mongoose.model('Discount', discountSchema);
  }
}

const Discount = mongoose.models['Discount'] || mongoose.model('Discount', discountSchema);

export default Discount;
