import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export async function GET() {
  const dataPath = join(process.cwd(), 'data', 'products.json');
  if (!existsSync(dataPath)) return NextResponse.json({ categories: [] });
  try {
    const raw = JSON.parse(readFileSync(dataPath, 'utf8'));
    const products = raw.products || [];
    const catMap = new Map<string, { slug: string; name: string; count: number }>();
    for (const p of products) {
      const cat = p.category || 'uncategorized';
      const existing = catMap.get(cat);
      if (existing) existing.count++;
      else catMap.set(cat, { slug: cat, name: cat.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), count: 1 });
    }
    return NextResponse.json({ categories: [...catMap.values()] });
  } catch { return NextResponse.json({ categories: [] }); }
}
