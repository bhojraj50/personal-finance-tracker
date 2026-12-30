import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { errorMessage } from '../api/client.js';
import { useFinance } from '../context/FinanceContext.jsx';
import { CATEGORIES } from '../utils/categories.js';
import { today } from '../utils/format.js';
import Field from './Field.jsx';

const blank = () => ({ type: 'expense', category: '', amount: '', date: today(), notes: '' });

function validate({ category, amount, date }) {
  const errors = {};
  if (!(Number(amount) > 0)) errors.amount = 'Enter an amount more than 0';
  else if (!/^\d*\.?\d{0,2}$/.test(amount)) errors.amount = 'Use at most 2 decimal places';
  if (!category) errors.category = 'Choose a category';
  if (!date) errors.date = 'Enter a valid date';
  return errors;
}

// One dialog for both adding (no transaction given) and editing.
export default function TransactionForm({ transaction, onClose }) {
  const { save } = useFinance();
  const dialog = useRef(null);
  const [values, setValues] = useState(() => (transaction ? { ...transaction, amount: String(transaction.amount) } : blank()));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const bind = (name) => ({
    value: values[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const { type, category, amount, date, notes } = values;
      await save({ type, category, amount: Number(amount), date, notes }, transaction?.id);
      toast.success(transaction ? 'Transaction updated' : 'Transaction added');
      onClose();
    } catch (error) {
      setErrors(error.response?.data?.fields ?? {});
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); onClose(); }} aria-labelledby="form-title" className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-line bg-card p-5 text-ink backdrop:bg-black/50">
      <form onSubmit={submit} noValidate className="space-y-4">
        <h2 id="form-title">{transaction ? 'Edit transaction' : 'Add transaction'}</h2>
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Type</legend>
          {['expense', 'income'].map((type) => (
            <label key={type} className="btn cursor-pointer has-checked:border-accent has-checked:bg-page has-focus-visible:outline-2 has-focus-visible:outline-accent">
              <input type="radio" name="type" className="sr-only" checked={values.type === type} onChange={() => setValues({ ...values, type, category: '' })} />
              {type === 'expense' ? 'Expense' : 'Income'}
            </label>
          ))}
        </fieldset>
        <Field label="Amount (₹)" error={errors.amount}><input type="text" inputMode="decimal" autoComplete="off" autoFocus {...bind('amount')} /></Field>
        <Field label="Category" error={errors.category}>
          <select {...bind('category')}>
            <option value="">Choose a category</option>
            {CATEGORIES[values.type].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Date" error={errors.date}><input type="date" min="1900-01-01" max="2099-12-31" {...bind('date')} /></Field>
        <Field label="Notes (optional)" error={errors.notes}><input type="text" maxLength={200} {...bind('notes')} /></Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </dialog>
  );
}
