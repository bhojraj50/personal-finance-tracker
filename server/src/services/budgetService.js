import { Budget } from '../models/Budget.js';
import { Transaction } from '../models/Transaction.js';
import { toPaise, toRupees } from '../utils/money.js';

export async function forMonth(userId, month) {
  const [limits, spending] = await Promise.all([
    // The latest limit set in or before this month is the one that counts.
    Budget.aggregate([
      { $match: { user: userId, month: { $lte: month } } },
      { $sort: { month: -1 } },
      { $group: { _id: '$category', amount: { $first: '$amountPaise' } } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, type: 'expense', date: { $gte: `${month}-01`, $lte: `${month}-31` } } },
      { $group: { _id: '$category', total: { $sum: '$amountPaise' } } },
    ]),
  ]);
  const toMap = (rows, key) => Object.fromEntries(rows.map((row) => [row._id, toRupees(row[key])]));
  return { month, limits: toMap(limits, 'amount'), spent: toMap(spending, 'total') };
}

export async function setLimit(userId, { category, month, amount }) {
  await Budget.updateOne(
    { user: userId, category, month },
    { $set: { amountPaise: toPaise(amount) } },
    { upsert: true, runValidators: true },
  );
  return forMonth(userId, month);
}
