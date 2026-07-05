import { StaticPage, createStaticMetadata } from '@/components/layout/StaticPage';

export const metadata = createStaticMetadata('Privacy Policy', 'How Luxe & Co handles your personal information.');

export default function PrivacyPage() {
  return (
    <StaticPage title="Privacy Policy">
      <p>We collect information you provide when creating an account, placing an order, or contacting support. This includes your name, email, shipping address, and order history.</p>
      <p>We use this data to process orders, improve our service, and communicate about your purchases. We do not sell your personal information to third parties.</p>
      <p>For questions about your data, contact <a href="mailto:privacy@luxeco.com" className="text-accent hover:underline">privacy@luxeco.com</a>.</p>
    </StaticPage>
  );
}
