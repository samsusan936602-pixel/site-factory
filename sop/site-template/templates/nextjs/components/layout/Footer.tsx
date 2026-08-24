"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const shopLinks = [{ label: "All Products", href: "/shop" }, { label: "Best Sellers", href: "/shop?sort=rating" }, { label: "New Arrivals", href: "/shop?sort=new" }];
const supportLinks = [{ label: "Contact Us", href: "/about" }, { label: "Shipping", href: "/terms" }, { label: "Returns", href: "/returns" }, { label: "FAQ", href: "/about" }];
const legalLinks = [{ label: "Privacy Policy", href: "/privacy" }, { label: "Refund Policy", href: "/refund" }, { label: "Terms of Service", href: "/terms" }, { label: "Cookie Policy", href: "/terms" }];

const paymentSVGs: { name: string; bg: string; content: string }[] = [
  { name: "visa", bg: "#1A1F71", content: '<path d="M20 22L22 11H25L23 22H20Z" fill="#fff"/><path d="M31 11C30.4 10.8 29.4 10.5 28.2 10.5C25.3 10.5 23.2 12 23.2 14.2C23.2 15.8 24.7 16.7 25.8 17.2C26.9 17.7 27.3 18.1 27.3 18.6C27.3 19.4 26.3 19.7 25.4 19.7C24.1 19.7 23.4 19.5 22.4 19.1L22 18.9L21.5 21.8C22.2 22.1 23.5 22.4 24.9 22.4C28 22.4 30 20.9 30 18.6C30 17.3 29.2 16.3 27.4 15.5C26.4 15 25.7 14.7 25.7 14.2C25.7 13.8 26.2 13.3 27.4 13.3C28.4 13.3 29.1 13.5 29.6 13.7L29.9 13.8L30.5 11Z" fill="#fff"/>' },
  { name: "mc", bg: "#1A1F71", content: '<circle cx="20" cy="16" r="7" fill="#EB001B"/><circle cx="29" cy="16" r="7" fill="#FFC107" opacity="0.8"/>' },
  { name: "amex", bg: "#1A1F71", content: '<path d="M6 19L9 12H12L15 19H12.5L11.8 17H9.2L8.5 19H6ZM9.8 15.3L9 13.5L8.2 15.3H9.8Z" fill="#fff"/><path d="M16 12H18.5L21 15.5V12H23.5V19H21L18.5 15.5V19H16V12Z" fill="#fff"/>' },
  { name: "paypal", bg: "#003087", content: '<path d="M16 12H21C23 12 24 13 23.5 15.5C23 18 21.5 19 19.5 19H17.5L17 22H14.5L16 12ZM18.5 14L17.8 17.5H19C19.8 17.5 20.5 17 20.5 15.5C20.5 14 20 14 19 14H18.5Z" fill="#fff"/><path d="M23 12H28C30 12 31 13 30.5 15.5C30 18 28.5 19 26.5 19H24.5L24 22H21.5L23 12ZM25.5 14L24.8 17.5H26C26.8 17.5 27.5 17 27.5 15.5C27.5 14 27 14 26 14H25.5Z" fill="#009CDE"/>' },
  { name: "apple", bg: "#000000", content: '<path d="M14 14.5C14 13 15 12 16 12C16 13 15 14.2 14 14.5ZM16.5 12C16.5 13.3 17.5 14.2 18.5 14.5C18.5 13 17.5 12.2 16.5 12Z" fill="#fff"/><path d="M13 15C12 15 11 15.5 11 17C11 19 12.5 21 14 21C14.7 21 15 20.5 15.5 20.5C16 20.5 16.3 21 17 21C18.5 21 20 19 20 17C20 15.5 19 15 18 15C17 15 16.5 15.5 15.5 15.5C14.5 15.5 14 15 13 15Z" fill="#fff"/><text x="22" y="19" fill="#fff" font-size="8" font-weight="bold" font-family="Arial">Pay</text>' },
];

export function Footer() {
  return (
    <footer className="bg-[var(--color-bg-primary)] border-t border-[var(--color-border)] mt-auto">
      <div className="section-elevated border-b border-[var(--color-border)]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-4xl lg:text-5xl mb-4"><span className="metal-text">JOIN THE LIST</span></h2>
            <p className="text-[var(--color-text-secondary)] mb-8 text-sm">Get 10% off your first order plus exclusive drops, tips, and early access to new arrivals.</p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="ENTER YOUR EMAIL" className="input-brand flex-1 rounded-sm px-4 py-3 text-sm uppercase tracking-wider" />
              <button type="submit" className="btn-brand bg-[var(--color-brand-cta)] text-white hover:opacity-90 px-8 py-3 rounded-sm text-sm uppercase tracking-wider glow-cta">Subscribe</button>
            </form>
          </div>
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="font-display text-3xl tracking-wider text-[var(--color-text-primary)] hover:text-[var(--color-brand-cta)] transition-colors">{{SITE_NAME}}</Link>
            <p className="mt-4 text-xs text-[var(--color-text-secondary)] leading-relaxed">{{SITE_DESCRIPTION}}</p>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[var(--color-text-secondary)] mb-4">Shop</h4>
            <ul className="space-y-2">{shopLinks.map((l) => <li key={l.href}><Link href={l.href} className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-brand-cta)] transition-colors">{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[var(--color-text-secondary)] mb-4">Support</h4>
            <ul className="space-y-2">{supportLinks.map((l) => <li key={l.href}><Link href={l.href} className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-brand-cta)] transition-colors">{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[var(--color-text-secondary)] mb-4">Legal</h4>
            <ul className="space-y-2">{legalLinks.map((l) => <li key={l.href}><Link href={l.href} className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-brand-cta)] transition-colors">{l.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[var(--color-text-secondary)] mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-[var(--color-text-secondary)]"><MapPin size={16} className="mt-0.5 flex-shrink-0 text-[var(--color-brand-cta)]" /><span>123 Main St<br />Portland, OR 97201</span></li>
              <li className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Phone size={16} className="flex-shrink-0 text-[var(--color-brand-cta)]" /><span>+1-XXX-XXX-XXXX</span></li>
              <li className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]"><Mail size={16} className="flex-shrink-0 text-[var(--color-brand-cta)]" /><a href="mailto:{{CONTACT_EMAIL}}" className="hover:text-[var(--color-brand-cta)] transition-colors">{{CONTACT_EMAIL}}</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--color-border)]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[var(--color-text-secondary)]">© {new Date().getFullYear()} {{SITE_NAME}}. All rights reserved.</p>
            <div className="flex items-center gap-2">
              {paymentSVGs.map((pm) => (
                <svg key={pm.name} width="40" height="26" viewBox="0 0 48 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-sm">
                  <rect width="48" height="32" rx="3" fill={pm.bg} />
                  <g dangerouslySetInnerHTML={{ __html: pm.content }} />
                </svg>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
