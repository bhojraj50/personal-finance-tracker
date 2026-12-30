// Creates a demo account with six months of made-up data: npm run seed
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { Budget } from '../src/models/Budget.js';
import { Transaction } from '../src/models/Transaction.js';
import { User } from '../src/models/User.js';
import { register } from '../src/services/authService.js';

const DEMO = { name: 'Demo User', email: 'demo@example.com', password: 'demo-password' };

await mongoose.connect(env.mongoUri);
const old = await User.findOne({ email: DEMO.email });
if (old) {
  await Promise.all([Transaction.deleteMany({ user: old._id }), Budget.deleteMany({ user: old._id }), old.deleteOne()]);
}
const user = (await register(DEMO)).user.id;

const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const rows = [];
let firstMonth;
for (let back = 5; back >= 0; back--) {
  const start = new Date(now.getFullYear(), now.getMonth() - back, 1);
  const month = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`;
  firstMonth ??= month;
  const add = (day, type, category, rupees, notes) =>
    rows.push({ user, type, category, amountPaise: rupees * 100, notes, date: `${month}-${String(day).padStart(2, '0')}` });
  add(1, 'income', 'Salary', 42000, 'Monthly salary');
  if (back % 2 === 0) add(14, 'income', 'Freelance', 6500 + back * 400, 'Website work');
  add(2, 'expense', 'Rent', 12000, 'Room rent');
  add(4, 'expense', 'Bills', 1450 + back * 60, 'Electricity and internet');
  add(6, 'expense', 'Food', 3200 + back * 150, 'Groceries');
  add(9, 'expense', 'Transport', 1300 + back * 45, 'Metro card and autos');
  add(12, 'expense', 'Shopping', 1800 + ((back * 1700) % 2900), 'Clothes');
  add(17, 'expense', 'Food', 1650 + back * 90, 'Eating out');
  add(20, 'expense', 'Entertainment', 750 + back * 80, 'Movies');
  if (back % 3 === 0) add(22, 'expense', 'Health', 1100, 'Medicines');
  if (back % 2 === 1) add(24, 'expense', 'Education', 2400, 'Online course');
}
await Transaction.insertMany(rows.filter((row) => row.date <= today));
const limits = { Rent: 12000, Food: 5000, Transport: 2000, Shopping: 3500, Bills: 1700, Entertainment: 700 };
await Budget.insertMany(
  Object.entries(limits).map(([category, rupees]) => ({ user, category, month: firstMonth, amountPaise: rupees * 100 })),
);
console.log(`Demo account ready: ${DEMO.email} / ${DEMO.password}`);
await mongoose.disconnect();
