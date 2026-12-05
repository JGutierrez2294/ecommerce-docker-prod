import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getAuthToken } from '@/lib/api';
import { OrdersList } from '@/components/OrdersList';

function OrdersSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-36 rounded-2xl bg-slate-800/70" />
      ))}
    </div>
  );
}

export default async function OrdersPage() {
  const token = await getAuthToken();
  if (!token) redirect('/login');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Historial de Compras</h1>
        <p className="text-sm text-slate-400">
          Órdenes y pagos confirmados con Stripe en tu cuenta.
        </p>
      </div>
      <Suspense fallback={<OrdersSkeleton />}>
        <OrdersList />
      </Suspense>
    </div>
  );
}