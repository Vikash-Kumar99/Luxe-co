import { StaticPage, createStaticMetadata } from '@/components/layout/StaticPage';

export const metadata = createStaticMetadata('Terms of Service', 'Terms and conditions for using Luxe & Co.');

export default function TermsPage() {
  return (
    <StaticPage title="Terms of Service">
      <p>By using this website, you agree to our terms of service. Products are subject to availability. Prices and promotions may change without notice.</p>
      <p>Demo payments on this site are simulated and do not process real charges. All product images and descriptions are for demonstration purposes.</p>
      <p>These terms are governed by the laws of the State of Oregon, United States.</p>
    </StaticPage>
  );
}
