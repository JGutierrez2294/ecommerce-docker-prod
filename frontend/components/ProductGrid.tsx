import Link from 'next/link';
import { getProducts } from '@/lib/api';
import { AddToCartButton } from './AddToCartButton';

export async function ProductGrid() {
  const products = await getProducts();

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
        No hay productos disponibles en el catálogo.
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <article
          key={product.id}
          className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-6 transition hover:border-slate-700"
        >
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="rounded-full bg-slate-800 px-2.5 py-1 font-mono text-sky-300">
                {product.sku}
              </span>
              <span>Stock: {product.stock}</span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">
              <Link href={`/products/${product.id}`} className="hover:text-sky-400">
                {product.name}
              </Link>
            </h2>
            <p className="mt-2 line-clamp-2 text-sm text-slate-300">
              {product.description ?? 'Producto disponible para envío inmediato.'}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
            <p className="text-xl font-extrabold text-white">${product.price}</p>
            <div className="flex items-center gap-2">
              <Link
                href={`/products/${product.id}`}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400"
              >
                Detalle
              </Link>
              <AddToCartButton product={product} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}