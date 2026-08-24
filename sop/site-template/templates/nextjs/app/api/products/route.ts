import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  attributes: Record<string, string>;
  variants: { id: string; title: string; price: number; available: boolean }[];
  rating: number;
  reviewCount: number;
  materials: string[];
  specs: Record<string, string>;
}

function loadProducts(): Product[] {
  const dataPath = join(process.cwd(), 'data', 'products.json');
  if (!existsSync(dataPath)) return [];
  try {
    const raw = JSON.parse(readFileSync(dataPath, 'utf8'));
    return raw.products || [];
  } catch { return []; }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const sort = searchParams.get('sort') || 'new';
  const category = searchParams.get('category');
  const limit = searchParams.get('limit');

  let products = loadProducts();

  if (category) products = products.filter((p) => p.category === category);

  switch (sort) {
    case 'price-asc': products.sort((a, b) => a.price - b.price); break;
    case 'price-desc': products.sort((a, b) => b.price - a.price); break;
    case 'rating': products.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
    default: products.sort((a, b) => (b as any).fetchedAt?.localeCompare((a as any).fetchedAt) || 0);
  }

  if (limit) products = products.slice(0, Number(limit));

  if (id) {
    const product = products.find((p) => p.id === id);
    return NextResponse.json({ product: product || null });
  }

  return NextResponse.json({ products });
}
