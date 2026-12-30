import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import * as transactions from '../services/transactionService.js';
import { csvRow } from '../utils/csv.js';
import { toRupees } from '../utils/money.js';

export const create = async (req, res) =>
  res.status(201).json(await transactions.create(req.user._id, req.valid.body));

export const list = async (req, res) => res.json(await transactions.list(req.user._id, req.valid.query));

export const update = async (req, res) =>
  res.json(await transactions.update(req.user._id, req.valid.params.id, req.valid.body));

export const remove = async (req, res) => {
  await transactions.remove(req.user._id, req.valid.params.id);
  res.status(204).end();
};

export const summary = async (req, res) => res.json(await transactions.summary(req.user._id, req.valid.query));

// Streams row by row, so a long history never has to fit in memory.
export const exportCsv = async (req, res) => {
  const cursor = transactions.exportCursor(req.user._id, req.valid.query);
  async function* rows() {
    yield '\uFEFF'; // lets Excel recognise UTF-8
    yield csvRow(['Date', 'Type', 'Category', 'Amount (INR)', 'Notes']);
    for await (const t of cursor) {
      yield csvRow([t.date, t.type, t.category, toRupees(t.amountPaise), t.notes]);
    }
  }
  res.type('text/csv').attachment('transactions.csv');
  await pipeline(Readable.from(rows()), res);
};
