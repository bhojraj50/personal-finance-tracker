import { NO_FILTERS, useFinance } from '../context/FinanceContext.jsx';
import { CATEGORIES } from '../utils/categories.js';
import { today, toDateText } from '../utils/format.js';
import DateInput from './DateInput.jsx';

const firstOfMonth = (monthsBack) => {
  const now = new Date();
  return toDateText(new Date(now.getFullYear(), now.getMonth() - monthsBack, 1));
};
const PRESETS = [
  ['All time', () => ({ from: '', to: '' })],
  ['This month', () => ({ from: firstOfMonth(0), to: today() })],
  ['Last 3 months', () => ({ from: firstOfMonth(2), to: today() })],
];

export default function FilterBar() {
  const { filters, setFilters } = useFinance();
  const categories = filters.type ? CATEGORIES[filters.type] : [...CATEGORIES.expense, ...CATEGORIES.income];
  const active = Object.values(filters).some(Boolean);

  // Moving one date past the other moves both, so the range is always valid.
  const setFrom = (from) => setFilters({ from, ...(filters.to && from > filters.to && { to: from }) });
  const setTo = (to) => setFilters({ to, ...(to && filters.from > to && { from: to }) });

  return (
    <section aria-label="Filters" className="card space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <label className="text-sm text-muted">Type
          <select className="input mt-1 text-ink" value={filters.type} onChange={(e) => setFilters({ type: e.target.value, category: '' })}>
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>
        <label className="text-sm text-muted">Category
          <select className="input mt-1 text-ink" value={filters.category} onChange={(e) => setFilters({ category: e.target.value })}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-sm text-muted">From
          <DateInput className="input mt-1 text-ink" value={filters.from} onChange={setFrom} />
        </label>
        <label className="text-sm text-muted">To
          <DateInput className="input mt-1 text-ink" value={filters.to} onChange={setTo} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(([label, range]) => {
          const dates = range();
          const selected = dates.from === filters.from && dates.to === filters.to;
          return (
            <button key={label} aria-pressed={selected} className={`btn px-3 text-sm ${selected ? 'btn-primary' : ''}`} onClick={() => setFilters(dates)}>{label}</button>
          );
        })}
        {active && <button className="btn px-3 text-sm" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}
      </div>
    </section>
  );
}
