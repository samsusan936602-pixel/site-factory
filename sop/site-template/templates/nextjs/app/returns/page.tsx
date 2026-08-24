import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Returns — {{SITE_NAME}}',
  description: 'Our 7-day return policy.',
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Return Policy</h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed" style={{ opacity: 0.8 }}>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>7-Day Return Window</h2>
          <p>You may return most items within 7 days of delivery for a full refund. Items must be unused and in original packaging.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>How to Initiate a Return</h2>
          <p>Email us at {{CONTACT_EMAIL}} with your order number and reason for return. We will send you a return shipping label within 24 hours.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>Refund Processing</h2>
          <p>Refunds are processed within 3-5 business days after we receive the returned item. The refund will be credited to your original payment method.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>Non-Returnable Items</h2>
          <p>Customized or personalized items, gift cards, and items marked as final sale are not eligible for returns.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>Damaged or Defective Items</h2>
          <p>If you receive a damaged or defective item, please contact us within 48 hours of delivery with photos. We will arrange a replacement or full refund at no cost to you.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-display)' }}>Contact Us</h2>
          <p>For any return-related questions, please email {{CONTACT_EMAIL}}. We are committed to making your return experience hassle-free.</p>
        </section>
      </div>
    </div>
  );
}
