export default function PageHeader({ title, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="min-w-0 break-words">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
