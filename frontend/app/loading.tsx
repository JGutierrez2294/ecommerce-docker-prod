export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-44 rounded-3xl bg-slate-800/70" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-56 rounded-2xl bg-slate-800/70" />
        ))}
      </div>
    </div>
  );
}