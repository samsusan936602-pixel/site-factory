"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ShoppingBag, Search, User } from "lucide-react";
import { useCart, cartCount } from "@/lib/store/cart";
import { useUI } from "@/lib/store/ui";
import { navLinks } from "@/config/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useCart((s) => s.items);
  const count = cartCount(items);
  const setCart = useUI((s) => s.setCart);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="bg-[var(--color-bg-primary)] border-b border-[var(--color-border)] text-center py-2 text-xs tracking-widest uppercase text-[var(--color-text-secondary)]">
        <span className="text-[var(--color-brand-cta)] font-bold">FREE SHIPPING</span> on orders over $50 —{" "}
        <Link href="/shop" className="link-underline text-[var(--color-text-primary)]">Shop Now</Link>
      </div>
      <header className={cn("fixed top-0 left-0 right-0 z-50 transition-all duration-300", scrolled ? "glass shadow-lg" : "bg-[var(--color-bg-primary)]")}>
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            <button className="lg:hidden text-[var(--color-text-primary)]" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href="/" className="font-display text-2xl lg:text-3xl tracking-wider text-[var(--color-text-primary)] hover:text-[var(--color-brand-cta)] transition-colors">
              {{SITE_NAME}}
            </Link>
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="text-sm uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors link-underline">
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-4">
              <button className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"><Search size={20} /></button>
              <Link href="/cart" className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors hidden sm:block"><User size={20} /></Link>
              <button onClick={() => setCart(true)} className="relative text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
                <ShoppingBag size={20} />
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[var(--color-brand-cta)] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{count}</span>
                )}
              </button>
            </div>
          </div>
        </div>
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="lg:hidden overflow-hidden bg-[var(--color-bg-primary)] border-t border-[var(--color-border)]">
              <nav className="flex flex-col p-4 gap-2">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                    className="py-3 px-4 text-sm uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-brand-cta)] hover:bg-[var(--color-bg-secondary)] rounded-sm transition-all">
                    {link.label}
                  </Link>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
