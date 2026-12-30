import { Transaction } from '../models/Transaction.js';
import { HttpError } from '../utils/HttpError.js';
import { toPaise, toRupees } from '../utils/money.js';
import { fillMonths } from '../utils/months.js';

// Every query starts from the logged-in user's id, so nobody can reach another user's data.
function buildQuery(userId, { type, category, from, to }) {
  const query = { user: userId };
  if (type) query.type = type;
  if (category) query.category = category;
  if (from || to) query.date = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  return query;
}

const toRecord = ({ amount, ...rest }) => ({ ...rest, amountPaise: toPaise(amount) });
const NEWEST_FIRST = { date: -1, _id: -1 };

export const create = (userId, data) => Transaction.create({ ...toRecord(data), user: userId });

export async function list(userId, { page, limit, ...filters }) {
  const query = buildQuery(userId, filters);
  const [items, total] = await Promise.all([
    Transaction.find(query).sort(NEWEST_FIRST).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(query),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function update(userId, id, data) {
  const transaction = await Transaction.findOneAndUpdate({ _id: id, user: userId }, toRecord(data), {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!transaction) throw new HttpError(404, 'Transaction not found');
  return transaction;
}

export async function remove(userId, id) {
  const { deletedCount } = await Transaction.deleteOne({ _id: id, user: userId });
  if (!deletedCount) throw new HttpError(404, 'Transaction not found');
}

export async function summary(userId, filters) {
  const [result] = await Transaction.aggregate([
    { $match: buildQuery(userId, filters) },
    {
      $facet: {
        totals: [{ $group: { _id: '$type', total: { $sum: '$amountPaise' } } }],
        categories: [
          { $match: { type: 'expense' } },
          { $group: { _id: '$category', total: { $sum: '$amountPaise' } } },
          { $sort: { total: -1, _id: 1 } },
        ],
        months: [
          { $group: { _id: { month: { $substrBytes: ['$date', 0, 7] }, type: '$type' }, total: { $sum: '$amountPaise' } } },
        ],
      },
    },
  ]);

  const totalOf = (type) => result.totals.find((t) => t._id === type)?.total ?? 0;
  const income = totalOf('income');
  const expense = totalOf('expense');

  const byMonth = {};
  for (const { _id, total } of result.months) {
    byMonth[_id.month] ??= { income: 0, expense: 0 };
    byMonth[_id.month][_id.type] = toRupees(total);
  }
  return {
    income: toRupees(income),
    expense: toRupees(expense),
    balance: toRupees(income - expense),
    byCategory: result.categories.map((c) => ({ category: c._id, total: toRupees(c.total) })),
    byMonth: fillMonths(Object.keys(byMonth)).map((month) => ({ month, income: 0, expense: 0, ...byMonth[month] })),
  };
}

export const exportCursor = (userId, filters) =>
  Transaction.find(buildQuery(userId, filters)).sort(NEWEST_FIRST).cursor();
