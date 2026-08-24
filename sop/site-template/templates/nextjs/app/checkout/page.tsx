'use client';

import { useCart, cartTotal } from '@/lib/store/cart';
import { formatUSD } from '@/lib/format';

export default function CheckoutPage() {
  const items = useCart((s) => s.items);
  const total = cartTotal(items);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Checkout</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          {/* Contact */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <h2 className="font-semibold mb-4">Contact Information</h2>
            <input type="email" required placeholder="Email address"
              className="w-full rounded-lg border px-4 py-3 text-sm outline-none"
              style={{ borderColor: 'var(--border)' }} />
          </div>
          {/* Shipping */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <h2 className="font-semibold mb-4">Shipping Address</h2>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="First name" className="rounded-lg border px-4 py-3 text-sm outline-none col-span-1" style={{ borderColor: 'var(--border)' }} />
              <input required placeholder="Last name" className="rounded-lg border px-4 py-3 text-sm outline-none col-span-1" style={{ borderColor: 'var(--border)' }} />
              <input required placeholder="Address" className="rounded-lg border px-4 py-3 text-sm outline-none col-span-2" style={{ borderColor: 'var(--border)' }} />
              <input required placeholder="City" className="rounded-lg border px-4 py-3 text-sm outline-none" style={{ borderColor: 'var(--border)' }} />
              <select required className="rounded-lg border px-4 py-3 text-sm outline-none" style={{ borderColor: 'var(--border)' }}>
                <option>United States</option>
              </select>
              <input required placeholder="State" className="rounded-lg border px-4 py-3 text-sm outline-none" style={{ borderColor: 'var(--border)' }} />
              <input required placeholder="ZIP code" className="rounded-lg border px-4 py-3 text-sm outline-none" style={{ borderColor: 'var(--border)' }} />
            </div>
          </div>
          {/* Payment placeholder */}
          <div className="rounded-xl p-6" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
            <h2 className="font-semibold mb-4">Payment</h2>
            <p className="text-sm opacity-50">Payment processing will be configured after deployment.</p>
          </div>
        </div>
        {/* Summary */}
        <div className="rounded-xl p-6 h-fit" style={{ border: '1px solid var(--border)', background: 'var(--surface)' }}>
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={`${item.productId}-${item.variant}`} className="flex gap-3 text-sm">
                <img src={item.image} alt="" className="h-12 w-12 rounded object-cover" />
                <div className="flex-1">
                  <div className="line-clamp-1">{item.title}</div>
                  <div className="text-xs opacity-50">x{item.qty}</div>
                </div>
                <span className="font-medium">{formatUSD(item.price * item.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t mt-4 pt-4 space-y-2 text-sm" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between"><span>Subtotal</span><span>{formatUSD(total)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span className="opacity-50">Free</span></div>
            <div className="flex justify-between font-semibold text-base pt-2" style={{ color: 'var(--primary)' }}>
              <span>Total</span><span>{formatUSD(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
