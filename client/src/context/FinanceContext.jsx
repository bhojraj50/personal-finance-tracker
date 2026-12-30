import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, errorMessage } from '../api/client.js';

const FinanceContext = createContext(null);
export const useFinance = () => useContext(FinanceContext);

export const NO_FILTERS = { type: '', category: '', from: '', to: '' };

// Holds the filters, the matching transactions and their summary, shared by the dashboard and history.
export function FinanceProvider({ children }) {
  const [filters, setFilterState] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const [list, setList] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const params = useMemo(() => Object.fromEntries(Object.entries(filters).filter(([, value]) => value)), [filters]);

  const setFilters = useCallback((changes) => {
    setFilterState((old) => ({ ...old, ...changes }));
    setPage(1);
  }, []);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    try {
      const [listResponse, summaryResponse] = await Promise.all([
        api.get('/transactions', { params: { ...params, page } }),
        api.get('/transactions/summary', { params }),
      ]);
      if (request !== latest.current) return; // a newer request has started
      if (page > listResponse.data.pages) return setPage(listResponse.data.pages);
      setList(listResponse.data);
      setSummary(summaryResponse.data);
      setError('');
    } catch (err) {
      if (request === latest.current) setError(errorMessage(err));
    }
  }, [params, page]);

  useEffect(() => {
    reload();
  }, [reload]);

  const save = async (values, id) => {
    if (id) await api.put(`/transactions/${id}`, values);
    else await api.post('/transactions', values);
    await reload();
  };

  // Optimistic: the row goes at once, and comes back if the server refuses.
  const remove = async (id) => {
    const before = list;
    latest.current++; // ignore any answer still on its way that includes the row
    setList({ ...list, total: list.total - 1, items: list.items.filter((item) => item.id !== id) });
    try {
      await api.delete(`/transactions/${id}`);
    } catch (err) {
      if (err.response?.status !== 404) {
        setList(before);
        throw err;
      }
    }
    await reload();
  };

  const value = { filters, setFilters, params, page, setPage, list, summary, error, reload, save, remove };
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
