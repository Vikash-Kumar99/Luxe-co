import { StaticPage, createStaticMetadata } from '@/components/layout/StaticPage';

export const metadata = createStaticMetadata(
  'Shipping & Returns',
  'Shipping rates, delivery times, and return policy for Luxe & Co.'
);

export default function ShippingPage() {
  return (
    <StaticPage title="Shipping & Returns" description="Everything you need to know about delivery and returns.">
      <h2 className="font-serif text-xl text-charcoal">Shipping</h2>
      <ul className="list-disc pl-5 space-y-2">
        <li>Standard (5–7 days): $5.99 — Free on orders over $150</li>
        <li>Express (2–3 days): $14.99</li>
        <li>Overnight: $29.99</li>
      </ul>
      <h2 className="font-serif text-xl text-charcoal pt-6">Returns</h2>
      <p>We offer a 30-day return policy on unworn items in original packaging. Initiate a return from your account dashboard or contact our support team.</p>
    </StaticPage>
  );
}
