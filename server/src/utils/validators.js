import { z } from 'zod';
import { CATEGORIES } from '../config/categories.js';

const isRealDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};
const date = z
  .string('Enter a date')
  .regex(/^(19|20)\d{2}-\d{2}-\d{2}$/, 'Enter a valid date')
  .refine(isRealDate, 'Enter a valid date');
const month = z.string('Choose a month').regex(/^(19|20)\d{2}-(0[1-9]|1[0-2])$/, 'Choose a valid month');
const twoDecimals = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-4;
const amount = z
  .number('Enter an amount')
  .max(1_000_000_000, 'That amount is too large')
  .refine(twoDecimals, 'Use at most 2 decimal places');
const type = z.enum(['income', 'expense'], 'Choose income or expense');

export const registerSchema = z.object({
  name: z.string('Enter your name').trim().min(1, 'Enter your name').max(60, 'Name is too long'),
  email: z.string('Enter your email').trim().toLowerCase().pipe(z.email('Enter a valid email')),
  password: z
    .string('Enter a password')
    .min(8, 'Use at least 8 characters')
    // bcrypt ignores everything after 72 bytes.
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long'),
});

export const loginSchema = z.object({
  email: z.string('Enter your email').trim().toLowerCase().min(1, 'Enter your email'),
  password: z.string('Enter your password').min(1, 'Enter your password'),
});

export const transactionSchema = z
  .object({
    type,
    category: z.string('Choose a category'),
    amount: amount.positive('Amount must be more than 0'),
    date,
    notes: z.string().trim().max(200, 'Notes can be up to 200 characters').default(''),
  })
  .refine((t) => CATEGORIES[t.type].includes(t.category), {
    path: ['category'],
    message: 'Choose a category from the list',
  });

const filters = {
  type: type.optional(),
  category: z.enum([...CATEGORIES.income, ...CATEGORIES.expense], 'Unknown category').optional(),
  from: date.optional(),
  to: date.optional(),
};
const ordered = (f) => !f.from || !f.to || f.from <= f.to;
const orderedError = { path: ['to'], message: 'The end date is before the start date' };

export const filterSchema = z.object(filters).refine(ordered, orderedError);
export const listSchema = z
  .object({
    ...filters,
    page: z.coerce.number().int().min(1).max(100_000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine(ordered, orderedError);

export const budgetQuerySchema = z.object({ month });
export const budgetSchema = z.object({
  category: z.enum(CATEGORIES.expense, 'Choose a category from the list'),
  month,
  amount: amount.min(0, 'Budget cannot be negative'),
});
export const idSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id') });
