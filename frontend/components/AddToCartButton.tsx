'use client';

import { useState } from 'react';
import type { Product } from '@/lib/api';
import { useCart } from './CartProvider';

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={product.stock <= 0}
      className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
    >
      {product.stock <= 0 ? 'Agotado' : added ? '¡Agregado!' : 'Agregar al carrito'}
    </button>
  );
}