"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart, cartCount, cartTotal } from "@/lib/store/cart";
import { useUI } from "@/lib/store/ui";
import { formatUSD } from "@/lib/format";

export function CartDrawer() {
  const items = useCart((s) => s.items);
  const remove = useCart((s) => s.remove);
  const updateQty = useCart((s) => s.updateQty);
  const open = useUI((s) => s.cartOpen);
  const setCart = useUI((s) => s.setCart);
  const count = cartCount(items);
  const total = cartTotal(items);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setCart(false)} className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm" />
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-[91] w-full max-w-md bg-[var(--color-bg-primary)] border-l border-[var(--color-border)] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-[var(--color-border)]">
              <h2 className="font-display text-2xl tracking-wider text-[var(--color-text-primary)]">YOUR CART ({count})</h2>
              <button onClick={() => setCart(false)} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag size={48} className="text-[var(--color-border)] mb-4" />
                  <p className="text-[var(--color-text-secondary)] text-sm mb-6">Your cart is empty</p>
                  <Link href="/shop" onClick={() => setCart(false)} className="btn-brand bg-[var(--color-brand-cta)] text-white hover:opacity-90 px-8 py-3 rounded-sm text-xs uppercase tracking-wider glow-cta">Start Shopping</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.div key={`${item.productId}-${item.variant}`} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
                        className="flex gap-4 p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-sm">
                        <img src={item.image} alt={item.title} className="w-20 h-20 object-cover rounded-sm flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm text-[var(--color-text-primary)] truncate">{item.title}</h3>
                          {item.variant && <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{item.variant}</p>}
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2">
                              <button onClick={() => updateQty(item.productId, item.variant, item.qty - 1)} className="w-7 h-7 flex items-center justify-center bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-elevated)] rounded-sm transition-colors"><Minus size={14} className="text-[var(--color-text-secondary)]" /></button>
                              <span className="text-sm text-[var(--color-text-primary)] w-8 text-center">{item.qty}</span>
                              <button onClick={() => updateQty(item.productId, item.variant, item.qty + 1)} className="w-7 h-7 flex items-center justify-center bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-elevated)] rounded-sm transition-colors"><Plus size={14} className="text-[var(--color-text-secondary)]" /></button>
                            </div>
                            <span className="text-sm font-medium text-[var(--color-brand-cta)]">{formatUSD(item.price * item.qty)}</span>
                          </div>
                          <button onClick={() => remove(item.productId, item.variant)} className="text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-danger)] transition-colors mt-1 flex items-center gap-1"><Trash2 size={12} /> Remove</button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
            {items.length > 0 && (
              <div className="border-t border-[var(--color-border)] p-6 space-y-4">
                <div className="flex items-center justify-between"><span className="text-sm uppercase tracking-wider text-[var(--color-text-secondary)]">Subtotal</span><span className="font-display text-2xl text-[var(--color-text-primary)]">{formatUSD(total)}</span></div>
                <p className="text-xs text-[var(--color-text-secondary)]">Shipping and taxes calculated at checkout</p>
                <Link href="/checkout" onClick={() => setCart(false)} className="btn-brand bg-[var(--color-brand-cta)] text-white hover:opacity-90 w-full px-8 py-4 rounded-sm text-sm uppercase tracking-wider glow-cta text-center block">Checkout</Link>
                <button onClick={() => setCart(false)} className="w-full text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] uppercase tracking-wider transition-colors">Continue Shopping</button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
