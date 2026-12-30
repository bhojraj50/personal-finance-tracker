import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CATEGORIES, categoryColor } from '../utils/categories.js';
import { formatCompact, formatMoney, formatMonth } from '../utils/format.js';

const tooltipStyle = {
  contentStyle: { background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 8 },
  itemStyle: { color: 'var(--ink)' },
  labelStyle: { color: 'var(--muted)' },
};
const Dot = ({ color }) => <span className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />;
const Empty = ({ children }) => <p className="py-16 text-center text-muted">{children}</p>;

export function CategoryPie({ data, total }) {
  // A fixed order keeps similar colours apart.
  const slices = CATEGORIES.expense
    .map((category) => data.find((row) => row.category === category))
    .filter(Boolean)
    .map((row) => ({ ...row, fill: categoryColor(row.category) }));
  return (
    <section className="card">
      <h2>Spending by category</h2>
      {!slices.length ? (
        <Empty>No expenses to show</Empty>
      ) : (
        <div className="mt-3 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={slices} dataKey="total" nameKey="category" innerRadius="55%" outerRadius="95%" stroke="var(--card)" strokeWidth={2} isAnimationActive={false} />
                <Tooltip formatter={(value) => formatMoney(value)} {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1.5 text-sm">
            {slices.map((row) => (
              <li key={row.category} className="flex items-center gap-2">
                <Dot color={row.fill} />
                <span className="min-w-0 flex-1">{row.category}</span>
                <span className="font-medium tabular-nums">{formatMoney(row.total)}</span>
                <span className="w-10 text-right text-muted tabular-nums">{Math.round((row.total / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

const SERIES = [
  { key: 'income', name: 'Income', color: 'var(--series-1)' },
  { key: 'expense', name: 'Expenses', color: 'var(--series-2)' },
];

export function MonthlyBars({ data }) {
  const recent = data.slice(-12);
  const tick = { fill: 'var(--muted)', fontSize: 13 };
  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2>Monthly trend</h2>
        <div className="flex gap-4 text-sm">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-2"><Dot color={s.color} />{s.name}</span>
          ))}
        </div>
      </div>
      {!recent.length ? (
        <Empty>No months to show</Empty>
      ) : (
        <>
          <div className="mt-3 h-56">
            <ResponsiveContainer>
              <BarChart data={recent} barGap={2} margin={{ top: 5, right: 0, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="month" tickFormatter={formatMonth} tick={tick} tickLine={false} axisLine={{ stroke: 'var(--line)' }} />
                <YAxis tickFormatter={formatCompact} tick={tick} tickLine={false} axisLine={false} width={58} />
                <Tooltip formatter={(value) => formatMoney(value)} labelFormatter={formatMonth} cursor={{ fill: 'var(--line)', opacity: 0.4 }} {...tooltipStyle} />
                {SERIES.map((s) => (
                  <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer py-2 text-muted">Show as table</summary>
            <table className="w-full text-right tabular-nums">
              <thead><tr className="text-muted"><th className="py-1 text-left font-medium">Month</th><th className="font-medium">Income</th><th className="font-medium">Expenses</th></tr></thead>
              <tbody>
                {recent.map((row) => (
                  <tr key={row.month} className="border-t border-line"><td className="py-1.5 text-left">{formatMonth(row.month)}</td><td>{formatMoney(row.income)}</td><td>{formatMoney(row.expense)}</td></tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}
