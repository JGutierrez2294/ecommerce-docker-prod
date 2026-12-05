import { getAuthToken } from '@/lib/api';
import { CheckoutClient } from '@/components/CheckoutClient';

export default async function CheckoutPage() {
  const token = await getAuthToken();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Carrito y Checkout</h1>
        <p className="text-sm text-slate-400">
          Confirma tus productos y procesa el pago seguro con Stripe.
        </p>
      </div>
      <CheckoutClient isAuthenticated={Boolean(token)} />
    </div>
  );
}