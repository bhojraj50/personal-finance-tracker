import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Loading from './components/Loading.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { FinanceProvider } from './context/FinanceContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import BudgetPage from './pages/BudgetPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';

export default function App() {
  const { user, status, retry } = useAuth();

  if (status === 'loading') return <Loading label="Opening your account" />;
  if (status === 'offline') {
    return (
      <main className="mx-auto max-w-sm p-8 text-center">
        <h1>Cannot reach the server</h1>
        <p className="my-4 text-muted">A free server can take a minute to wake up.</p>
        <button className="btn btn-primary" onClick={retry}>Try again</button>
      </main>
    );
  }
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return (
    <FinanceProvider key={user.id}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FinanceProvider>
  );
}
