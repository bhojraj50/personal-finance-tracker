import mongoose from 'mongoose';

// A limit applies from `month` onwards, until a later month sets a new one.
const budgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true },
  month: { type: String, required: true },
  amountPaise: { type: Number, required: true, min: 0 },
});

budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

export const Budget = mongoose.model('Budget', budgetSchema);
