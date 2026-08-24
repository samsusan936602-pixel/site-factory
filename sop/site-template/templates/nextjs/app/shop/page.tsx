'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import { Product } from '@/lib/api/types';
import { ProductCard } from '@/components/ProductCard';
import { Reveal } from '@/components/Reveal';

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProducts({ sort: 'new' }).then((list) => { setProducts(list); setLoading(false); });
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Reveal>
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>All Products</h1>
        <p className="mt-2 text-sm" style={{ opacity: 0.5 }}>Browse our complete collection</p>
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }} />
            ))
          : products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
    </div>
  );
