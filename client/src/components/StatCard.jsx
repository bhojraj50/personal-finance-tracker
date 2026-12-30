export default function StatCard({ label, value, color, negative }) {
  return (
    <div className="card">
      <p className="flex items-center gap-2 text-sm text-muted">
        {color && <span className="size-2.5 rounded-full" style={{ background: color }} />}
        {label}
      </p>
      <p className={`mt-1 text-2xl font-bold break-words md:text-3xl ${negative ? 'text-danger' : ''}`}>{value}</p>
    </div>
  );
}
