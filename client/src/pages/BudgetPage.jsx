import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../api/client.js';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { useFinance } from '../context/FinanceContext.jsx';
import { CATEGORIES } from '../utils/categories.js';
import { formatFullMonth, formatMoney, shiftMonth, thisMonth } from '../utils/format.js';

function BudgetRow({ category, limit, spent, onSave }) {
  const [value, setValue] = useState(limit ? String(limit) : '');
  const [saving, setSaving] = useState(false);
  const over = limit > 0 && spent > limit;
  const changed = Number(value || 0) !== limit;

  const submit = async (event) => {
    event.preventDefault();
    if (!/^\d*\.?\d{0,2}$/.test(value)) return toast.error('Enter an amount such as 2500 or 2500.50');
    setSaving(true);
    await onSave(category, Number(value || 0));
    setSaving(false);
  };

  return (
    <li className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div>
        <div className="flex flex-wrap justify-between gap-x-3">
          <span className="font-medium">{category}</span>
          <span className={`text-sm tabular-nums ${over ? 'font-semibold text-danger' : 'text-muted'}`}>
            {!limit ? `${formatMoney(spent)} spent, no limit`
              : over ? `Over by ${formatMoney(spent - limit)}`
              : `${formatMoney(limit - spent)} left`}
          </span>
        </div>
        {limit > 0 && (
          <>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div className="h-full rounded-full" style={{ width: `${Math.min(100, (spent / limit) * 100)}%`, background: over ? 'var(--danger)' : 'var(--accent)' }} />
            </div>
            <p className="mt-1 text-sm text-muted tabular-nums">{formatMoney(spent)} of {formatMoney(limit)}</p>
          </>
        )}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input className="input md:w-32" inputMode="decimal" autoComplete="off" placeholder="Limit in ₹" aria-label={`Monthly limit for ${category} in rupees`} value={value} onChange={(e) => setValue(e.target.value)} />
        <button className="btn" disabled={saving || !changed}>Save</button>
      </form>
    </li>
  );
}

export default function BudgetPage() {
  const { list } = useFinance(); // changes after a transaction is added, so the figures reload
  const [month, setMonth] = useState(thisMonth);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const current = useRef(month);
  current.current = month;

  const load = useCallback(async () => {
    try {
      const response = await api.get('/budgets', { params: { month } });
      if (current.current !== month) return;
      setData(response.data);
      setError('');
    } catch (err) {
      if (current.current === month) setError(errorMessage(err));
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load, list]);

  const save = async (category, amount) => {
    try {
      const response = await api.put('/budgets', { category, month, amount });
      if (current.current === month) setData(response.data);
      toast.success(amount ? `${category} limit saved` : `${category} limit removed`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const ready = data?.month === month;
  // Only categories with a limit count here, so the three figures agree with each other.
  const limited = ready ? CATEGORIES.expense.filter((c) => data.limits[c] > 0) : [];
  const total = (source) => limited.reduce((sum, c) => sum + Math.round((source[c] ?? 0) * 100), 0) / 100;
  const budget = ready ? total(data.limits) : 0;
  const spent = ready ? total(data.spent) : 0;

  return (
    <>
      <PageHeader title="Monthly budget">
        <button className="btn" aria-label="Previous month" onClick={() => setMonth(shiftMonth(month, -1))}>←</button>
        <span aria-live="polite" className="flex min-w-36 items-center justify-center font-medium">{formatFullMonth(month)}</span>
        <button className="btn" aria-label="Next month" onClick={() => setMonth(shiftMonth(month, 1))}>→</button>
      </PageHeader>
      <LoadError message={error} onRetry={load} />
      {ready ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Budget" value={formatMoney(budget)} />
            <StatCard label="Spent from budget" value={formatMoney(spent)} />
            <StatCard label={spent > budget ? 'Over budget' : 'Left'} value={formatMoney(Math.abs(budget - spent))} negative={spent > budget} />
          </div>
          <section className="card">
            <h2>Limits by category</h2>
            <p className="text-sm text-muted">A new limit applies from {formatFullMonth(month)} onwards. Earlier months stay as they were. Clear the box and save to remove one.</p>
            <ul className="mt-2 divide-y divide-line">
              {CATEGORIES.expense.map((category) => (
                <BudgetRow key={`${month}-${category}-${data.limits[category] ?? 0}`} category={category} limit={data.limits[category] ?? 0} spent={data.spent[category] ?? 0} onSave={save} />
              ))}
            </ul>
          </section>
        </>
      ) : (
        !error && <Loading />
      )}
    </>
  );
}
