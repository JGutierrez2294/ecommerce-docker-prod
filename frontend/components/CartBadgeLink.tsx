'use client';

import Link from 'next/link';
import { useCart } from './CartProvider';

export function CartBadgeLink() {
  const { totalItems } = useCart();

  return (
    <Link
      href="/checkout"
      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:border-sky-400"
    >
      Carrito
      <span className="rounded-full bg-sky-500 px-2 py-0.5 text-xs font-bold text-slate-950">
        {totalItems}
      </span>
    </Link>
  );
}