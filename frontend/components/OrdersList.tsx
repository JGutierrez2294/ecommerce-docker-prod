import { getUserOrders } from '@/lib/api';

export async function OrdersList() {
  const orders = await getUserOrders();

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
        Aún no tienes compras registradas. Explora el catálogo para realizar tu primera orden.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <article
          key={order.id}
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Orden #{order.id}</h2>
              <p className="text-xs text-slate-400">
                Fecha: {new Date(order.created_at).toLocaleString('es-SV')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                  order.status === 'paid'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {order.status}
              </span>
              <span className="text-lg font-extrabold text-white">${order.total} USD</span>
            </div>
          </div>

          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between">
                <span>
                  {item.product?.name ?? `Producto #${item.product_id}`} × {item.quantity}
                </span>
                <span className="font-medium text-white">${item.subtotal}</span>
              </li>
            ))}
          </ul>

          {order.payment && (
            <p className="mt-4 border-t border-slate-800 pt-3 font-mono text-xs text-slate-400">
              Stripe ID: {order.payment.stripe_payment_intent_id} · Estado: {order.payment.status}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}