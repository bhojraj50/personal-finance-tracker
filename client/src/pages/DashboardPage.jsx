import { lazy, Suspense, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import FilterBar from '../components/FilterBar.jsx';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import TransactionList from '../components/TransactionList.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFinance } from '../context/FinanceContext.jsx';
import { formatMoney } from '../utils/format.js';

// The chart library is large, so it loads after the login page.
const CategoryPie = lazy(() => import('../components/Charts.jsx').then((m) => ({ default: m.CategoryPie })));
const MonthlyBars = lazy(() => import('../components/Charts.jsx').then((m) => ({ default: m.MonthlyBars })));

export default function DashboardPage() {
  const { user } = useAuth();
  const { list, summary, error, reload, setPage } = useFinance();
  const { openForm } = useOutletContext();

  useEffect(() => setPage(1), [setPage]); // "recent" means the first page

  return (
    <>
      <PageHeader title={`Hello, ${user.name}`}>
        <button className="btn btn-primary" onClick={() => openForm()}>Add transaction</button>
      </PageHeader>
      <LoadError message={error} onRetry={reload} />
      <FilterBar />
      {summary && list ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Income" value={formatMoney(summary.income)} color="var(--series-1)" />
            <StatCard label="Expenses" value={formatMoney(summary.expense)} color="var(--series-2)" />
            <StatCard label="Balance" value={formatMoney(summary.balance)} negative={summary.balance < 0} />
          </div>
          <Suspense fallback={<Loading label="Loading charts" />}>
            <div className="grid gap-4 lg:grid-cols-2">
              <CategoryPie data={summary.byCategory} total={summary.expense} />
              <MonthlyBars data={summary.byMonth} />
            </div>
          </Suspense>
          <section className="card">
            <div className="flex items-center justify-between">
              <h2>Recent transactions</h2>
              <Link to="/history" className="flex min-h-11 items-center font-medium text-accent underline">See all</Link>
            </div>
            <TransactionList items={list.items.slice(0, 5)} />
          </section>
        </>
      ) : (
        !error && <Loading />
      )}
    </>
  );
}
