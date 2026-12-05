'use server';

import { revalidatePath } from 'next/cache';
import { API_BASE_URL, getAuthToken } from '@/lib/api';

export interface CheckoutItemInput {
  product_id: number;
  quantity: number;
}

export interface CheckoutResult {
  success: boolean;
  message: string;
  orderId?: number;
  paymentIntentId?: string;
  total?: string;
}

export async function processCheckoutAction(
  items: CheckoutItemInput[],
  paymentMethod = 'pm_card_visa'
): Promise<CheckoutResult> {
  const token = await getAuthToken();

  if (!token) {
    return {
      success: false,
      message: 'Debes iniciar sesión antes de completar tu compra.',
    };
  }

  if (items.length === 0) {
    return {
      success: false,
      message: 'Tu carrito está vacío.',
    };
  }

  // 1. Crear orden en Laravel
  const orderRes = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ items }),
  });

  const orderJson = await orderRes.json().catch(() => ({}));
  if (!orderRes.ok || !orderJson.data?.id) {
    return {
      success: false,
      message: orderJson.message ?? 'No se pudo crear la orden.',
    };
  }

  const orderId: number = orderJson.data.id;

  // 2. Procesar pago con Stripe
  const paymentRes = await fetch(`${API_BASE_URL}/payments/charge`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      order_id: orderId,
      payment_method: paymentMethod,
    }),
  });

  const paymentJson = await paymentRes.json().catch(() => ({}));
  if (!paymentRes.ok) {
    return {
      success: false,
      message: paymentJson.message ?? 'La orden se creó, pero falló el cobro en Stripe.',
      orderId,
    };
  }

  // 3. Revalidar vistas para evitar UI desactualizada (stock e historial)
  revalidatePath('/');
  revalidatePath('/orders');
  revalidatePath('/checkout');

  return {
    success: true,
    message: '¡Compra confirmada y pagada exitosamente con Stripe!',
    orderId,
    paymentIntentId: paymentJson.data?.payment?.stripe_payment_intent_id,
    total: paymentJson.data?.order?.total ?? orderJson.data.total,
  };
}