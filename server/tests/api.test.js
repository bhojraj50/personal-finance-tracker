import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters';
const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { Budget } = await import('../src/models/Budget.js');

let mongo;
const app = createApp({ loginLimit: 1000 });
const password = 'correct-horse';

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Budget.init()]); // wait for the unique indexes
});
after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
beforeEach(async () => {
  for (const collection of await mongoose.connection.db.collections()) await collection.deleteMany({});
});

async function signUp(email = 'asha@example.com') {
  const res = await request(app).post('/auth/register').send({ name: 'Asha', email, password });
  assert.equal(res.status, 201);
  const call = (method) => (url, body) => {
    const req = request(app)[method](url).set('Authorization', `Bearer ${res.body.token}`);
    return body ? req.send(body) : req;
  };
  return { ...res.body, get: call('get'), post: call('post'), put: call('put'), del: call('delete') };
}
const expense = (over) => ({ type: 'expense', category: 'Food', amount: 100, date: '2026-05-10', notes: '', ...over });

describe('auth', () => {
  test('registers, logs in and returns the user without the password', async () => {
    await signUp('Asha@Example.com');
    const res = await request(app).post('/auth/login').send({ email: 'asha@example.com', password });
    assert.equal(res.status, 200);
    const me = await request(app).get('/auth/me').set('Authorization', `Bearer ${res.body.token}`);
    assert.deepEqual(Object.keys(me.body.user), ['id', 'name', 'email']);
    const stored = await User.findOne().select('+passwordHash');
    assert.notEqual(stored.passwordHash, password);
  });
  test('gives the same answer for a wrong password and an unknown email', async () => {
    await signUp();
    const wrong = await request(app).post('/auth/login').send({ email: 'asha@example.com', password: 'nope' });
    const unknown = await request(app).post('/auth/login').send({ email: 'who@example.com', password });
    assert.equal(wrong.status, 401);
    assert.deepEqual([unknown.status, unknown.body], [wrong.status, wrong.body]);
  });
  test('rejects a duplicate email, a short password and an injected object', async () => {
    await signUp();
    const send = (body) => request(app).post('/auth/register').send({ name: 'A', email: 'asha@example.com', password, ...body });
    assert.equal((await send({})).status, 409);
    assert.ok((await send({ password: 'short' })).body.fields.password);
    const injected = await request(app).post('/auth/login').send({ email: { $gt: '' }, password });
    assert.equal(injected.status, 400);
  });
  test('protected routes refuse missing, expired and forged tokens', async () => {
    const { user } = await signUp();
    const expired = jwt.sign({}, process.env.JWT_SECRET, { subject: user.id, expiresIn: -1 });
    const forged = jwt.sign({}, 'another-secret', { subject: user.id });
    for (const url of ['/transactions', '/transactions/summary', '/transactions/export', '/budgets?month=2026-05', '/auth/me']) {
      assert.equal((await request(app).get(url)).status, 401, url);
      for (const token of [expired, forged]) {
        assert.equal((await request(app).get(url).set('Authorization', `Bearer ${token}`)).status, 401, url);
      }
    }
  });
  test('limits repeated login attempts', async () => {
    const limited = createApp({ loginLimit: 2 });
    const attempt = () => request(limited).post('/auth/login').send({ email: 'x@example.com', password: 'x' });
    await attempt();
    await attempt();
    assert.equal((await attempt()).status, 429);
  });
});

describe('transactions', () => {
  test('adds, lists, edits and deletes', async () => {
    const me = await signUp();
    const { body: created, status } = await me.post('/transactions', expense({ amount: 99.99, notes: ' Lunch ' }));
    assert.equal(status, 201);
    assert.deepEqual([created.amount, created.notes], [99.99, 'Lunch']);
    const edited = await me.put(`/transactions/${created.id}`, expense({ amount: 120, category: 'Bills' }));
    assert.deepEqual([edited.body.amount, edited.body.category], [120, 'Bills']);
    assert.equal((await me.del(`/transactions/${created.id}`)).status, 204);
    assert.equal((await me.del(`/transactions/${created.id}`)).status, 404);
    assert.equal((await me.get('/transactions')).body.total, 0);
  });
  test('refuses bad input', async () => {
    const me = await signUp();
    const bad = [{ amount: 0 }, { amount: -5 }, { amount: 1.999 }, { amount: '5' }, { date: '2026-02-30' }, { date: 'today' }, { category: 'Salary' }, { type: 'gift' }];
    for (const over of bad) assert.equal((await me.post('/transactions', expense(over))).status, 400, JSON.stringify(over));
    assert.equal((await me.del('/transactions/not-an-id')).status, 400);
    assert.equal((await me.get('/transactions?from=2026-06-01&to=2026-05-01')).status, 400);
  });
  test('one user cannot see, edit or delete the transactions of another', async () => {
    const asha = await signUp();
    const ravi = await signUp('ravi@example.com');
    const { body } = await asha.post('/transactions', expense());
    assert.equal((await ravi.get('/transactions')).body.total, 0);
    assert.equal((await ravi.get('/transactions/summary')).body.expense, 0);
    assert.equal((await ravi.put(`/transactions/${body.id}`, expense())).status, 404);
    assert.equal((await ravi.del(`/transactions/${body.id}`)).status, 404);
    assert.equal((await asha.get('/transactions')).body.total, 1);
  });
  test('filters by type, category and dates, newest first, in pages', async () => {
    const me = await signUp();
    await me.post('/transactions', expense({ date: '2026-04-30' }));
    await me.post('/transactions', expense({ date: '2026-05-01', category: 'Rent' }));
    await me.post('/transactions', expense({ date: '2026-05-31' }));
    await me.post('/transactions', expense({ date: '2026-05-15', type: 'income', category: 'Salary' }));
    const dates = async (query) => (await me.get(`/transactions?${query}`)).body.items.map((t) => t.date);
    assert.deepEqual(await dates('from=2026-05-01&to=2026-05-31'), ['2026-05-31', '2026-05-15', '2026-05-01']);
    assert.deepEqual(await dates('category=Rent'), ['2026-05-01']);
    assert.deepEqual(await dates('type=income'), ['2026-05-15']);
    assert.deepEqual(await dates('limit=3&page=2'), ['2026-04-30']);
  });
  test('summary adds up exactly and includes months with nothing in them', async () => {
    const me = await signUp();
    await me.post('/transactions', expense({ amount: 0.1, date: '2025-12-05' }));
    await me.post('/transactions', expense({ amount: 0.2, date: '2025-12-06' }));
    await me.post('/transactions', expense({ amount: 1000, type: 'income', category: 'Salary', date: '2026-02-01' }));
    const { body } = await me.get('/transactions/summary');
    assert.deepEqual([body.income, body.expense, body.balance], [1000, 0.3, 999.7]);
    assert.deepEqual(body.byCategory, [{ category: 'Food', total: 0.3 }]);
    assert.deepEqual(body.byMonth.map((m) => m.month), ['2025-12', '2026-01', '2026-02']);
  });
  test('exports the filtered rows as safe CSV', async () => {
    const me = await signUp();
    await me.post('/transactions', expense({ notes: '=1+1, "quoted"' }));
    await me.post('/transactions', expense({ category: 'Rent' }));
    const res = await me.get('/transactions/export?category=Food');
    assert.match(res.headers['content-type'], /text\/csv/);
    assert.equal(res.text.replace('\uFEFF', ''), 'Date,Type,Category,Amount (INR),Notes\r\n2026-05-10,expense,Food,100,"\'=1+1, ""quoted"""\r\n');
  });
});

describe('budgets', () => {
  test('a limit carries forward until it changes, and never backwards', async () => {
    const me = await signUp();
    await me.put('/budgets', { category: 'Food', month: '2026-03', amount: 5000 });
    await me.put('/budgets', { category: 'Food', month: '2026-06', amount: 6000 });
    const limit = async (month) => (await me.get(`/budgets?month=${month}`)).body.limits.Food;
    assert.deepEqual(
      [await limit('2026-02'), await limit('2026-03'), await limit('2026-05'), await limit('2026-07')],
      [undefined, 5000, 5000, 6000],
    );
  });
  test('counts only the expenses of that month', async () => {
    const me = await signUp();
    await me.post('/transactions', expense({ amount: 250, date: '2026-05-31' }));
    await me.post('/transactions', expense({ amount: 999, date: '2026-06-01' }));
    assert.deepEqual((await me.get('/budgets?month=2026-05')).body.spent, { Food: 250 });
  });
});
