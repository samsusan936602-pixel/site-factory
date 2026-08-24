import { Reveal } from '@/components/Reveal';

export default function RefundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Reveal>
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Return &amp; Refund Policy</h1>
        <p className="mt-2 text-sm opacity-50">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8 space-y-6 text-sm leading-relaxed" style={{ opacity: 0.75 }}>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>1. 7-Day Return Policy</h2>
          <p>We offer a <strong>7-day return window</strong> from the date of delivery. If you are not completely satisfied with your purchase, you may return it within 7 days for a full refund or exchange.</p>
          <p className="mt-2">This policy exceeds the standard 30-day return period required by most retailers, reflecting our confidence in our products and commitment to customer satisfaction.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>2. Eligibility</h2>
          <p>To be eligible for a return, your item must be:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Unused, unworn, and in the same condition you received it</li>
            <li>In the original packaging with all tags attached</li>
            <li>Accompanied by the original receipt or proof of purchase</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>3. Non-Returnable Items</h2>
          <p>The following items cannot be returned:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Gift cards</li>
            <li>Downloadable software or digital products</li>
            <li>Personalized or custom-made items</li>
            <li>Hazardous materials, flammable liquids, or gases</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>4. How to Initiate a Return</h2>
          <p>Contact us at <strong>{{CONTACT_EMAIL}}</strong> with your order number and reason for return. We will provide you with a return shipping label and instructions.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>5. Refund Processing</h2>
          <p>Once we receive and inspect your return, we will process your refund within <strong>3-5 business days</strong>. The refund will be credited to your original payment method. Please allow an additional 5-10 business days for the refund to appear on your statement.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>6. Return Shipping</h2>
          <p>We provide free return shipping for defective or incorrect items. For other returns, a flat-rate shipping fee of $5.99 will be deducted from your refund.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>7. Exchanges</h2>
          <p>We offer free exchanges for items of equal value within 7 days of delivery. Contact us to arrange an exchange.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>8. Damaged or Defective Items</h2>
          <p>If your item arrives damaged or defective, please contact us within 48 hours of delivery with photos of the damage. We will arrange a full refund or replacement at no cost to you.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>9. Late or Missing Refunds</h2>
          <p>If you haven&apos;t received your refund within 10 business days, please check with your bank or credit card company, then contact us at <strong>{{CONTACT_EMAIL}}</strong>.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>10. Contact Us</h2>
          <p>For any questions about returns and refunds, contact us at: <strong>{{CONTACT_EMAIL}}</strong></p>
        </section>
      </Reveal>
    </div>
  );
}
