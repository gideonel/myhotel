import mongoose from 'mongoose';

const penaltyRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  // windowBefore: number of hours before check-in this rule applies
  windowBeforeHours: { type: Number, required: true },
  // type: percentage or fixed amount
  type: { type: String, enum: ['percentage', 'amount'], required: true },
  value: { type: Number, required: true },
  active: { type: Boolean, default: true },
  priority: { type: Number, default: 10 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.PenaltyRule || mongoose.model('PenaltyRule', penaltyRuleSchema);
