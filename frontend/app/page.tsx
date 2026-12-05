import { Suspense } from 'react';
import { ProductGrid } from '@/components/ProductGrid';

function ProductsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 animate-pulse">
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <div key={n} className="h-56 rounded-2xl bg-slate-800/70" />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-sky-950 p-8 md:p-12">
        <span className="inline-block rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-300">
          Next.js 16 App Router · Laravel 12 API · Stripe
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-white md:text-5xl">
          Tecnología al instante con pagos seguros
        </h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Explora nuestro catálogo en vivo, arma tu carrito y procesa compras seguras con autenticación JWT y Stripe.
        </p>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-bold text-white">Catálogo de Productos</h2>
        <Suspense fallback={<ProductsSkeleton />}>
          <ProductGrid />
        </Suspense>
      </section>
    </div>
  );
}