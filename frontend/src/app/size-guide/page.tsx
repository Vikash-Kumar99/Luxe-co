import { StaticPage, createStaticMetadata } from '@/components/layout/StaticPage';

export const metadata = createStaticMetadata('Size Guide', 'Sizing information for Luxe & Co apparel and footwear.');

export default function SizeGuidePage() {
  return (
    <StaticPage title="Size Guide" description="Find your perfect fit across our collections.">
      <h2 className="font-serif text-xl text-charcoal">Apparel</h2>
      <p>Our apparel runs true to size with a relaxed, modern fit. If between sizes, we recommend sizing up for outerwear and sweaters.</p>
      <h2 className="font-serif text-xl text-charcoal pt-6">Footwear</h2>
      <p>Footwear is listed in US sizing. Leather styles may require a short break-in period. Half sizes are not available for all styles.</p>
    </StaticPage>
  );
}
