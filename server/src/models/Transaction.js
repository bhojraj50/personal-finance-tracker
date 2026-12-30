import mongoose from 'mongoose';
import { toRupees } from '../utils/money.js';

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    category: { type: String, required: true },
    amountPaise: { type: Number, required: true, min: 1 },
    // YYYY-MM-DD text: a calendar day has no time zone, and this format sorts correctly.
    date: { type: String, required: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

transactionSchema.index({ user: 1, date: -1, _id: -1 });

transactionSchema.set('toJSON', {
  transform: (doc) => ({
    id: doc.id,
    type: doc.type,
    category: doc.category,
    amount: toRupees(doc.amountPaise),
    date: doc.date,
    notes: doc.notes,
  }),
});

export const Transaction = mongoose.model('Transaction', transactionSchema);
