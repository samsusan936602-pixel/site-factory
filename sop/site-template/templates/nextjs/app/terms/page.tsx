import { Reveal } from '@/components/Reveal';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Reveal>
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Terms of Service</h1>
        <p className="mt-2 text-sm opacity-50">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8 space-y-6 text-sm leading-relaxed" style={{ opacity: 0.75 }}>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>1. Acceptance of Terms</h2>
          <p>By accessing or using our website and services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>2. Eligibility</h2>
          <p>Our services are available to individuals who are at least 18 years old and can form legally binding contracts. By using our services, you represent and warrant that you meet these requirements.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>3. Products and Pricing</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>All product descriptions, images, and specifications are as accurate as possible</li>
            <li>Prices are displayed in USD and are subject to change without notice</li>
            <li>We reserve the right to limit order quantities</li>
            <li>Product availability is subject to change</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>4. Orders and Payment</h2>
          <p>By placing an order, you are making an offer to purchase. We may accept or decline any order. Payment must be received before we ship your order. We accept major credit cards, PayPal, and Apple Pay.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>5. Shipping</h2>
          <p id="shipping">We ship to addresses within the United States. Orders are processed within 1-2 business days. Standard shipping takes 3-7 business days. Free shipping is available on orders over $50.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>6. Returns and Refunds</h2>
          <p>Please refer to our <a href="/refund" className="underline" style={{ color: 'var(--primary)' }}>Return &amp; Refund Policy</a> for detailed information about returns, exchanges, and refunds.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>7. Intellectual Property</h2>
          <p>All content on this website, including text, images, logos, and designs, is our property or licensed to us. You may not reproduce, distribute, or create derivative works without our written consent.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>8. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our services. Our total liability shall not exceed the amount you paid for the product.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>9. Indemnification</h2>
          <p>You agree to indemnify and hold us harmless from any claims, losses, or damages arising from your violation of these terms or your use of our services.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>10. Governing Law</h2>
          <p>These terms are governed by the laws of the United States. Any disputes shall be resolved in the courts of competent jurisdiction.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>11. Changes to Terms</h2>
          <p>We reserve the right to modify these terms at any time. Changes will be effective upon posting. Your continued use of our services constitutes acceptance of any changes.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>12. Cookies and Tracking</h2>
          <p id="cookies">We use cookies and similar tracking technologies to improve your browsing experience. Essential cookies are necessary for site functionality. Analytics cookies help us understand how visitors interact with our site. You can manage cookie preferences through your browser settings.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>13. Contact</h2>
          <p>For questions about these Terms, contact us at: <strong>{{CONTACT_EMAIL}}</strong></p>
        </section>
      </Reveal>
    </div>
  );
}
