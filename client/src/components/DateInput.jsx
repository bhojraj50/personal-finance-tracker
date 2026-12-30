import { useEffect, useState } from 'react';

// Keeps half-typed dates to itself, and reports only complete valid ones (or an empty box).
export default function DateInput({ value, onChange, ...props }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const handle = (e) => {
    setDraft(e.target.value);
    if (e.target.validity.valid) onChange(e.target.value);
  };
  return <input type="date" min="1900-01-01" max="2099-12-31" value={draft} onChange={handle} {...props} />;
}
