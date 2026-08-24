'use client';

import Link from 'next/link';
import { useCart, cartTotal } from '@/lib/store/cart';
import { formatUSD } from '@/lib/format';

export default function CartPage() {
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  const updateQty = useCart((s) => s.updateQty);
  const total = cartTotal(items);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Shopping Cart</h1>
      {items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="opacity-50 mb-4">Your cart is empty</p>
          <Link href="/shop" className="rounded-full px-6 py-3 text-sm font-medium"
            style={{ background: 'var(--primary)', color: 'var(--paper)' }}>Continue Shopping</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variant}`} className="flex gap-4 rounded-xl p-4"
                style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
                <img src={item.image} alt={item.title} className="h-24 w-24 rounded-lg object-cover" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{item.title}</div>
                  <div className="text-xs opacity-50 mt-1">{item.variant}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(item.productId, item.variant, item.qty - 1)}
                        className="h-7 w-7 rounded border text-sm flex items-center justify-center">-</button>
                      <span className="text-sm w-5 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.productId, item.variant, item.qty + 1)}
                        className="h-7 w-7 rounded border text-sm flex items-center justify-center">+</button>
                    </div>
                    <span className="font-semibold" style={{ color: 'var(--primary)' }}>{formatUSD(item.price * item.qty)}</span>
                  </div>
                </div>
                <button onClick={() => remove(item.productId, item.variant)} className="text-sm opacity-30 hover:opacity-100 self-start">&times;</button>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <h2 className="font-semibold">Order Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatUSD(total)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span className="opacity-50">Calculated at checkout</span></div>
              <div className="border-t pt-2 mt-2 flex justify-between font-semibold text-base"
                style={{ borderColor: 'var(--border)' }}>
                <span>Total</span><span style={{ color: 'var(--primary)' }}>{formatUSD(total)}</span>
              </div>
            </div>
            <a href="/checkout" className="block mt-4 rounded-full py-3 text-center text-sm font-semibold"
              style={{ background: 'var(--primary)', color: 'var(--paper)' }}>Checkout</a>
            <Link href="/shop" className="block mt-3 text-center text-sm opacity-50 hover:opacity-100">Continue Shopping</Link>
          </div>
        </div>
      )}
    </div>
  );
}
