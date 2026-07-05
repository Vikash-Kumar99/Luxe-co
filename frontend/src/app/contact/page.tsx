import { StaticPage, createStaticMetadata } from '@/components/layout/StaticPage';

export const metadata = createStaticMetadata(
  'Contact Us',
  'Get in touch with the Luxe & Co team.'
);

export default function ContactPage() {
  return (
    <StaticPage title="Contact Us" description="We would love to hear from you.">
      <p>Email us at <a href="mailto:hello@luxeco.com" className="text-accent hover:underline">hello@luxeco.com</a> or call <a href="tel:+15551234567" className="text-accent hover:underline">+1 (555) 123-4567</a>.</p>
      <p>Our support team is available Monday through Friday, 9am–6pm PST. We typically respond within one business day.</p>
      <p>For order inquiries, please include your order number for faster assistance.</p>
    </StaticPage>
  );
}
