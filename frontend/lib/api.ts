import { cookies } from 'next/headers';

export const API_BASE_URL =
  process.env.API_BASE_URL ?? 'http://127.0.0.1:8000/api';

export const AUTH_COOKIE_NAME = 'ecommerce_jwt';

export interface Product {
  id: number;
  name: string;
  sku: string;
  description: string | null;
  price: string;
  stock: number;
  is_active: boolean;
}

export interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: string;
  subtotal: string;
  product?: Product;
}

export interface Payment {
  id: number;
  stripe_payment_intent_id: string;
  amount: string;
  currency: string;
  status: string;
  payment_method: string | null;
}

export interface Order {
  id: number;
  total: string;
  status: 'pending' | 'paid' | 'cancelled';
  created_at: string;
  items: OrderItem[];
  payment?: Payment | null;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
}

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value ?? null;
}

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE_URL}/products`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error('No se pudo cargar el catálogo de productos desde la API.');
  }

  const json = await res.json();
  return (json.data ?? []) as Product[];
}

export async function getProductById(id: string): Promise<Product | null> {
  const res = await fetch(`${API_BASE_URL}/products/${id}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error('No se pudo obtener el detalle del producto.');
  }

  const json = await res.json();
  return (json.data ?? null) as Product | null;
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const token = await getAuthToken();
  if (!token) return null;

  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) return null;

  const json = await res.json();
  return (json.user ?? null) as UserProfile | null;
}

export async function getUserOrders(): Promise<Order[]> {
  const token = await getAuthToken();
  if (!token) {
    throw new Error('Debes iniciar sesión para consultar tu historial.');
  }

  const res = await fetch(`${API_BASE_URL}/orders`, {
    cache: 'no-store',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('No se pudo obtener el historial de compras.');
  }

  const json = await res.json();
  return (json.data ?? []) as Order[];
}