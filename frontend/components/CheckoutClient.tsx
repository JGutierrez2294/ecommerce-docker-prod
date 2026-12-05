'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useCart } from './CartProvider';
import { processCheckoutAction, type CheckoutResult } from '@/app/actions/checkout';

export function CheckoutClient({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { items, totalPrice, updateQuantity, removeItem, clearCart } = useCart();
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<CheckoutResult | null>(null);

  const handleCheckout = () => {
    setResult(null);
    startTransition(async () => {
      const payload = items.map((i) => ({
        product_id: i.product.id,
        quantity: i.quantity,
      }));
      const res = await processCheckoutAction(payload, 'pm_card_visa');
      setResult(res);
      if (res.success) {
        clearCart();
      }
    });
  };

  if (result?.success) {
    return (
      <div className="rounded-2xl border border-emerald-700/60 bg-emerald-950/30 p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          Pago confirmado con Stripe
        </p>
        <h2 className="mt-2 text-2xl font-bold text-white">{result.message}</h2>
        <p className="mt-3 text-sm text-slate-300">
          Orden <strong>#{result.orderId}</strong> · Total pagado: <strong>${result.total} USD</strong>
        </p>
        {result.paymentIntentId && (
          <p className="mt-1 font-mono text-xs text-slate-400">
            Referencia Stripe: {result.paymentIntentId}
          </p>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/orders"
            className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
          >
            Ver mi historial de compras
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-white hover:border-sky-400"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
        <h2 className="text-xl font-bold text-white">Tu carrito está vacío</h2>
        <p className="mt-2 text-sm text-slate-400">
          Agrega productos desde el catálogo para procesar tu compra con Stripe.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Explorar catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map(({ product, quantity }) => (
          <div
            key={product.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
          >
            <div>
              <h3 className="font-bold text-white">{product.name}</h3>
              <p className="text-sm text-slate-400">${product.price} c/u</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => updateQuantity(product.id, quantity - 1)}
                className="h-8 w-8 rounded-lg border border-slate-700 text-white hover:border-sky-400"
              >
                -
              </button>
              <span className="w-6 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => updateQuantity(product.id, quantity + 1)}
                className="h-8 w-8 rounded-lg border border-slate-700 text-white hover:border-sky-400"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeItem(product.id)}
                className="ml-2 text-xs text-rose-400 hover:underline"
              >
                Quitar
              </button>
            </div>
          </div>
        ))}
      </div>

      <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-bold text-white">Resumen de compra</h2>
        <div className="mt-4 flex justify-between border-b border-slate-800 pb-4 text-sm">
          <span className="text-slate-400">Total a pagar</span>
          <span className="text-xl font-extrabold text-white">${totalPrice.toFixed(2)} USD</span>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Método de prueba Stripe: <code className="text-sky-300">pm_card_visa</code>
        </p>

        {result && !result.success && (
          <p className="mt-4 rounded-xl border border-rose-800 bg-rose-950/40 p-3 text-xs text-rose-300">
            {result.message}
          </p>
        )}

        {isAuthenticated ? (
          <button
            type="button"
            onClick={handleCheckout}
            disabled={isPending}
            className="mt-6 w-full rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {isPending ? 'Procesando pago con Stripe...' : 'Crear orden y pagar con Stripe'}
          </button>
        ) : (
          <Link
            href="/login"
            className="mt-6 block w-full rounded-xl bg-sky-500 px-5 py-3 text-center text-sm font-bold text-slate-950 hover:bg-sky-400"
          >
            Inicia sesión para pagar
          </Link>
        )}
      </aside>
    </div>
  );
}