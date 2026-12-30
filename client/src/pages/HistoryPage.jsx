import { useState } from 'react';
import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api/client.js';
import FilterBar from '../components/FilterBar.jsx';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import PageHeader from '../components/PageHeader.jsx';
import TransactionList from '../components/TransactionList.jsx';
import { useFinance } from '../context/FinanceContext.jsx';

export default function HistoryPage() {
  const { list, params, page, setPage, error, reload } = useFinance();
  const { openForm } = useOutletContext();
  const [exporting, setExporting] = useState(false);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const { data } = await api.get('/transactions/export', { params, responseType: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(data);
      link.download = 'transactions.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      toast.error('Could not export. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader title="Transaction history">
        <button className="btn" disabled={exporting || !list?.total} onClick={exportCsv}>{exporting ? 'Exporting…' : 'Export CSV'}</button>
        <button className="btn btn-primary" onClick={() => openForm()}>Add transaction</button>
      </PageHeader>
      <LoadError message={error} onRetry={reload} />
      <FilterBar />
      {list ? (
        <section className="card">
          <p className="text-sm text-muted">{list.total} {list.total === 1 ? 'transaction' : 'transactions'}</p>
          <TransactionList items={list.items} />
          {list.pages > 1 && (
            <div className="mt-3 flex items-center justify-between">
              <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</button>
              <span className="text-sm text-muted">Page {list.page} of {list.pages}</span>
              <button className="btn" disabled={page >= list.pages} onClick={() => setPage(page + 1)}>Older</button>
            </div>
          )}
        </section>
      ) : (
        !error && <Loading />
      )}
    </>
  );
}
