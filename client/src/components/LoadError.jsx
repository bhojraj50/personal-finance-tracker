export default function LoadError({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="card flex flex-wrap items-center justify-between gap-3 text-danger">
      {message}
      <button className="btn text-ink" onClick={onRetry}>Try again</button>
    </div>
  );
}
