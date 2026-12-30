import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import TransactionForm from './TransactionForm.jsx';

const LINKS = [['/', 'Dashboard'], ['/history', 'History'], ['/budget', 'Budget']];

export default function Layout() {
  const { logout } = useAuth();
  const [form, setForm] = useState(null); // null when closed, otherwise { transaction }
  const openForm = (transaction) => setForm({ transaction });

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="bg-brand text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 md:gap-6">
          <span className="text-lg font-bold whitespace-nowrap">Finance Tracker</span>
          {/* Along the bottom on phones, in the header from md up */}
          <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-card text-ink md:static md:border-0 md:bg-transparent md:text-white">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `flex min-h-14 flex-1 items-center justify-center px-4 md:min-h-11 md:rounded-lg ${isActive ? 'font-bold text-accent underline decoration-2 underline-offset-8 md:text-white' : ''}`}>{label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center">
            <ThemeToggle />
            <button className="min-h-11 px-3 whitespace-nowrap" onClick={logout}>Log out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6 md:space-y-5"><Outlet context={{ openForm }} /></main>
      {form && <TransactionForm transaction={form.transaction} onClose={() => setForm(null)} />}
    </div>
  );
}
