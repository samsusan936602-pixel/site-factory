"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Truck, Shield, RotateCcw, ChevronRight } from "lucide-react";
import { api } from "@/lib/api/client";
import { Product } from "@/lib/api/types";
import { ProductCard } from "@/components/product/ProductCard";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/Button";
import { useEffect, useState } from "react";

const testimonials = [
  { name: "Sarah M.", location: "Portland, OR", text: "Absolutely love the quality and attention to detail. Fast shipping and beautiful packaging. Will order again!", rating: 5 },
  { name: "James K.", location: "Denver, CO", text: "Exactly what I was looking for. The craftsmanship is outstanding and it arrived sooner than expected.", rating: 5 },
  { name: "Olivia R.", location: "Austin, TX", text: "Great experience from start to finish. Premium quality at a fair price. Highly recommended.", rating: 5 },
];

const trustItems = [
  { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
  { icon: Shield, title: "Secure Checkout", desc: "256-bit SSL encryption" },
  { icon: RotateCcw, title: "7-Day Returns", desc: "Hassle-free return policy" },
  { icon: Star, title: "Top Rated", desc: "From 2,000+ happy customers" },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProducts({ sort: "rating", limit: 8 }).then((list) => { setFeatured(list); setLoading(false); });
  }, []);

  return (
    <>
      {/* 1. Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, var(--color-bg-primary) 0%, var(--color-bg-secondary) 50%, var(--color-bg-primary) 100%)" }} />
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full opacity-10 blur-3xl" style={{ background: "var(--color-brand-cta)" }} />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full opacity-8 blur-3xl" style={{ background: "var(--color-accent)" }} />
        </div>
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-[var(--color-brand-cta)] text-sm uppercase tracking-[0.3em] mb-4 font-medium">Premium Quality</motion.p>
              <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="font-display text-5xl lg:text-7xl leading-none mb-6">
                <span className="block text-[var(--color-text-primary)]">DISCOVER SOMETHING</span>
                <span className="block brand-text text-glow-cta">SPECIAL</span>
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="text-[var(--color-text-secondary)] text-lg mb-8 max-w-lg">{{SITE_DESCRIPTION}}</motion.p>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="flex flex-wrap gap-4">
                <Link href="/shop"><Button size="lg" className="glow-cta">Shop Now <ChevronRight size={18} /></Button></Link>
                <Link href="/about"><Button variant="outline" size="lg">Our Story</Button></Link>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative flex justify-center lg:justify-end">
              <div className="relative w-72 h-72 lg:w-96 lg:h-96 rounded-3xl overflow-hidden card-brand noise-overlay">
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <span className="text-6xl lg:text-8xl opacity-20">SHOP</span>
                  <span className="text-lg font-medium brand-text" style={{ fontFamily: "var(--font-display)" }}>Premium Collection</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
          <div className="w-6 h-10 border-2 border-[var(--color-text-secondary)] rounded-full flex items-start justify-center p-1.5">
            <motion.div animate={{ y: [0, 12, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-1 h-2 bg-[var(--color-brand-cta)] rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* 2. Trust Bar */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-bg-primary)]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {trustItems.map((item, i) => (
              <RevealOnScroll key={i} delay={i * 0.1} className="flex items-center gap-3">
                <item.icon size={24} className="text-[var(--color-brand-cta)] flex-shrink-0" />
                <div><p className="text-sm font-medium text-[var(--color-text-primary)]">{item.title}</p><p className="text-xs text-[var(--color-text-secondary)]">{item.desc}</p></div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="section-elevated py-20">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-[var(--color-brand-cta)] text-sm uppercase tracking-[0.3em] mb-3">Top Picks</p>
              <h2 className="font-display text-5xl lg:text-6xl"><span className="metal-text">FEATURED PRODUCTS</span></h2>
            </div>
            <Link href="/shop"><Button variant="outline" size="md">View All <ChevronRight size={16} /></Button></Link>
          </RevealOnScroll>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {loading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-80 skeleton-shimmer rounded-sm" />) : featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* 4. Category Banner */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0"><div className="absolute inset-0 bg-gradient-to-r from-[var(--color-bg-primary)] to-transparent" /></div>
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="max-w-xl">
            <p className="text-[var(--color-brand-cta)] text-sm uppercase tracking-[0.3em] mb-3">Explore</p>
            <h2 className="font-display text-5xl lg:text-7xl mb-6 text-[var(--color-text-primary)]">FIND YOUR PERFECT MATCH</h2>
            <p className="text-[var(--color-text-secondary)] text-lg mb-8">Browse our curated collections designed for every style and occasion. Quality you can feel, prices you will love.</p>
            <Link href="/shop"><Button size="lg" className="glow-cta">Browse Collections <ChevronRight size={18} /></Button></Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* 5. Brand Story */}
      <section className="py-20 max-w-[1400px] mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <RevealOnScroll>
            <p className="text-[var(--color-brand-cta)] text-sm uppercase tracking-[0.3em] mb-3">Our Story</p>
            <h2 className="font-display text-5xl lg:text-6xl mb-6"><span className="metal-text">BORN FROM PASSION</span></h2>
            <div className="divider-brand w-32 mb-6" />
            <p className="text-[var(--color-text-secondary)] text-base mb-4 leading-relaxed">{{SITE_NAME}} was founded with a simple mission: to bring premium quality products to discerning customers who value both aesthetics and functionality.</p>
            <p className="text-[var(--color-text-secondary)] text-base mb-8 leading-relaxed">Every product in our collection is carefully selected and tested. If we would not use it ourselves, we will not sell it. That is our promise.</p>
            <Link href="/about"><Button variant="outline" size="md">Read More <ChevronRight size={16} /></Button></Link>
          </RevealOnScroll>
          <RevealOnScroll delay={0.2}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm card-brand">
              <div className="absolute inset-0 flex items-center justify-center"><span className="text-8xl opacity-20">SHOP</span></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 6. Reviews */}
      <section className="section-elevated py-20">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8">
          <RevealOnScroll className="text-center mb-12">
            <p className="text-[var(--color-brand-cta)] text-sm uppercase tracking-[0.3em] mb-3">Reviews</p>
            <h2 className="font-display text-5xl lg:text-6xl"><span className="metal-text">WHAT CUSTOMERS SAY</span></h2>
          </RevealOnScroll>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((review, i) => (
              <RevealOnScroll key={i} delay={i * 0.1}>
                <div className="card-brand p-6 rounded-sm h-full">
                  <div className="flex gap-1 mb-4">{Array.from({ length: review.rating }).map((_, j) => <Star key={j} size={16} className="fill-[var(--color-brand-cta)] text-[var(--color-brand-cta)]" />)}</div>
                  <p className="text-sm text-[var(--color-text-secondary)] mb-4 italic">"{review.text}"</p>
                  <div><p className="text-sm font-medium text-[var(--color-text-primary)]">{review.name}</p><p className="text-xs text-[var(--color-text-secondary)]">{review.location}</p></div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
