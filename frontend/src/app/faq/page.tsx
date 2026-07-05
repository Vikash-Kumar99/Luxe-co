import { StaticPage, createStaticMetadata } from '@/components/layout/StaticPage';

export const metadata = createStaticMetadata('FAQ', 'Frequently asked questions about Luxe & Co.');

export default function FaqPage() {
  return (
    <StaticPage title="FAQ" description="Answers to common questions.">
      <h2 className="font-serif text-xl text-charcoal">How do I track my order?</h2>
      <p>Sign in to your account and visit My Orders. Tracking details appear once your order ships.</p>
      <h2 className="font-serif text-xl text-charcoal pt-6">Can I use a coupon code?</h2>
      <p>Yes. Enter your code at checkout or in your cart. One coupon per order.</p>
      <h2 className="font-serif text-xl text-charcoal pt-6">Is payment secure?</h2>
      <p>Yes. This demo uses simulated checkout. In production, payments are processed through PCI-compliant providers.</p>
    </StaticPage>
  );
}
