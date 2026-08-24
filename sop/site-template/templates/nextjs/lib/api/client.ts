import { Product } from './types';

const API_BASE = '/api';

async function fetchJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export const api = {
  getProducts: (params?: { sort?: string; category?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.sort) q.set('sort', params.sort);
    if (params?.category) q.set('category', params.category);
    if (params?.limit) q.set('limit', String(params.limit));
    return fetchJSON<{ products: Product[] }>(`/products?${q}`).then((r) => r.products);
  },
  getProduct: (id: string) => fetchJSON<{ product: Product }>(`/products?id=${id}`).then((r) => r.product),
};
