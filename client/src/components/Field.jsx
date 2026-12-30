import { cloneElement, useId } from 'react';

// A label, one input and its error, connected for screen readers.
export default function Field({ label, error, children }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      {cloneElement(children, {
        id,
        className: 'input',
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
      })}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}
