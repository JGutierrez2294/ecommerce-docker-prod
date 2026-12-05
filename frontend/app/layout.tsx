import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/api';
import { logoutAction } from '@/app/actions/auth';
import { CartProvider } from '@/components/CartProvider';
import { CartBadgeLink } from '@/components/CartBadgeLink';
import './globals.css';

export const metadata: Metadata = {
  title: 'TechStore | E-Commerce Next.js 16 + Laravel + Stripe',
  description: 'Frontend e-commerce de alto rendimiento con Server Components, Server Actions y Stripe.',
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <CartProvider>
          <header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
              <Link href="/" className="text-xl font-extrabold tracking-tight text-white">
                Tech<span className="text-sky-400">Store</span>
              </Link>

              <nav className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
                <Link href="/" className="hover:text-white">Catálogo</Link>
                <CartBadgeLink />
                {user ? (
                  <>
                    <Link href="/orders" className="hover:text-white">Mis compras</Link>
                    <span className="hidden text-xs text-slate-400 sm:inline">{user.name}</span>
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-rose-400 hover:text-rose-300"
                      >
                        Salir
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="hover:text-white">Iniciar sesión</Link>
                    <Link
                      href="/register"
                      className="rounded-lg bg-sky-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-sky-400"
                    >
                      Registro
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}