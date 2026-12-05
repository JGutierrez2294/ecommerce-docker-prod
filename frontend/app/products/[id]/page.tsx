import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductById } from '@/lib/api';
import { AddToCartButton } from '@/components/AddToCartButton';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm font-medium text-sky-400 hover:underline">
        ← Volver al catálogo
      </Link>

      <article className="rounded-3xl border border-slate-800 bg-slate-900 p-8 md:p-10">
        <span className="rounded-full bg-slate-800 px-3 py-1 font-mono text-xs text-sky-300">
          SKU: {product.sku}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-white">{product.name}</h1>
        <p className="mt-4 max-w-2xl text-slate-300">
          {product.description ?? 'Producto de alta calidad disponible para envío inmediato.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
          <div>
            <p className="text-xs text-slate-400">Precio</p>
            <p className="text-3xl font-extrabold text-white">${product.price} USD</p>
            <p className="mt-1 text-xs text-slate-400">Unidades disponibles: {product.stock}</p>
          </div>
          <AddToCartButton product={product} />
        </div>
      </article>
    </div>
  );
}
