'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-rose-800/60 bg-rose-950/30 p-8 text-center">
      <h2 className="text-xl font-bold text-rose-300">Error de conexión con la API</h2>
      <p className="mt-2 text-sm text-slate-300">{error.message}</p>
      <p className="mt-1 text-xs text-slate-400">
        Verifica que tu backend Laravel esté encendido en http://127.0.0.1:8000.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
      >
        Reintentar
      </button>
    </div>
  );
}
