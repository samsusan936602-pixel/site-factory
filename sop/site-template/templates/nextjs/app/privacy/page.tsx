import { Reveal } from '@/components/Reveal';

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Reveal>
        <h1 className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Privacy Policy</h1>
        <p className="mt-2 text-sm opacity-50">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </Reveal>
      <Reveal delay={0.1} className="mt-8 space-y-6 text-sm leading-relaxed" style={{ opacity: 0.75 }}>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>1. Information We Collect</h2>
          <p>We collect information you provide directly, including:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Name, email address, shipping address, and phone number when you place an order</li>
            <li>Payment information (processed securely through our payment providers)</li>
            <li>Account credentials if you create an account</li>
            <li>Communications you send to us (customer support, reviews, etc.)</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>2. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Process and fulfill your orders, including shipping and delivery</li>
            <li>Send order confirmations, updates, and shipping notifications</li>
            <li>Provide customer support and respond to your inquiries</li>
            <li>Improve our products, services, and website experience</li>
            <li>Detect and prevent fraud or unauthorized activities</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>3. Information Sharing</h2>
          <p>We do not sell your personal information. We share your information only with:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Payment processors (Stripe, PayPal) to complete transactions</li>
            <li>Shipping carriers (USPS, UPS, FedEx) to deliver your orders</li>
            <li>Analytics providers to understand website usage (anonymized data)</li>
            <li>Law enforcement when required by law or to protect our rights</li>
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>4. Data Security</h2>
          <p>We implement industry-standard security measures including SSL encryption, secure payment processing, and regular security audits. However, no method of transmission over the Internet is 100% secure.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>5. Your Rights (CCPA)</h2>
          <p>If you are a California resident, you have the right to:</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Know what personal information we collect and how it is used</li>
            <li>Request deletion of your personal information</li>
            <li>Opt out of the sale of your personal information (we do not sell it)</li>
            <li>Non-discrimination for exercising your privacy rights</li>
          </ul>
          <p className="mt-2">To exercise these rights, contact us at the email below.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>6. Cookies</h2>
          <p>We use essential cookies to operate our website. We may also use analytics cookies to understand how visitors interact with our site. You can control cookie preferences through your browser settings.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>7. Children&apos;s Privacy</h2>
          <p>Our services are not directed to individuals under 13. We do not knowingly collect personal information from children under 13.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>8. Changes to This Policy</h2>
          <p>We may update this policy from time to time. We will notify you of any material changes by posting the new policy on this page with an updated &ldquo;Last updated&rdquo; date.</p>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--ink)' }}>9. Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us at: <strong>{{CONTACT_EMAIL}}</strong></p>
        </section>
      </Reveal>
    </div>
  );
}
