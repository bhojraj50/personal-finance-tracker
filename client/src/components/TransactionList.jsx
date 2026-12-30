import toast from 'react-hot-toast';
import { useOutletContext } from 'react-router-dom';
import { errorMessage } from '../api/client.js';
import { useFinance } from '../context/FinanceContext.jsx';
import { categoryColor } from '../utils/categories.js';
import { formatDate, formatMoney } from '../utils/format.js';

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function TransactionList({ items }) {
  const { remove } = useFinance();
  const { openForm } = useOutletContext();

  const handleDelete = async (item) => {
    try {
      await remove(item.id);
      toast.success('Transaction deleted');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (!items.length) return <p className="py-10 text-center text-muted">No transactions here yet. Add one, or change the filters.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const income = item.type === 'income';
        const name = `${item.category}, ${formatMoney(item.amount)}, ${formatDate(item.date)}`;
        return (
          <li key={item.id} className="flex items-center gap-2 py-2">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: income ? 'var(--accent)' : categoryColor(item.category) }} />
            <div className="min-w-0 flex-1 px-1">
              <p className="font-medium">{item.category} <span className="text-sm font-normal text-muted">{income ? 'Income' : 'Expense'}</span></p>
              <p className="text-sm break-words text-muted">{formatDate(item.date)}{item.notes && `, ${item.notes}`}</p>
            </div>
            <p className={`font-semibold tabular-nums ${income ? 'text-accent' : ''}`}>{income ? '+' : '−'}{formatMoney(item.amount)}</p>
            <div className="flex">
              <button className="icon-btn" aria-label={`Edit ${name}`} onClick={() => openForm(item)}><Icon d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" /></button>
              <button className="icon-btn hover:text-danger" aria-label={`Delete ${name}`} onClick={() => handleDelete(item)}><Icon d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
