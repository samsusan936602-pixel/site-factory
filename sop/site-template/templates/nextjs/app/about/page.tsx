import { Reveal } from '@/components/Reveal';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Reveal>
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>About Us</h1>
      </Reveal>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <Reveal>
          <div className="space-y-4 text-sm leading-relaxed" style={{ opacity: 0.7 }}>
            <p>
              We are passionate about bringing you high-quality products that enhance your daily life.
              Every item in our collection is carefully curated to meet our standards of excellence.
            </p>
            <p>
              Our mission is simple: provide exceptional products with exceptional service.
              We believe shopping should be easy, enjoyable, and trustworthy.
            </p>
            <p>
              Based in the United States, we serve customers nationwide with fast, reliable shipping
              and a commitment to your satisfaction.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-2xl overflow-hidden aspect-video" style={{ background: 'var(--surface)' }}>
            <div className="w-full h-full flex items-center justify-center text-sm opacity-30">About Image</div>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <div id="contact" className="rounded-2xl p-8" style={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)' }}>
          <h2 className="text-2xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Contact Us</h2>
          <p className="mt-2 text-sm" style={{ opacity: 0.5 }}>We&apos;d love to hear from you.</p>
          <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <input type="email" required placeholder="Your email"
              className="w-full rounded-full border px-4 py-3 text-sm outline-none"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)' }} />
            <textarea required rows={4} placeholder="Your message"
              className="w-full rounded-xl border px-4 py-3 text-sm outline-none resize-none"
              style={{ borderColor: 'var(--border)', background: 'var(--surface)' }} />
            <button className="rounded-full px-6 py-3 text-sm font-medium transition-colors"
              style={{ background: 'var(--primary)', color: 'var(--paper)' }}>
              Send Message
            </button>
          </form>
        </div>
      </Reveal>
    </div>
  );
}
