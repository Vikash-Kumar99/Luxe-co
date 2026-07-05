import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Luxe & Co — our story, values, and commitment to quality craftsmanship.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      <h1 className="font-serif text-4xl text-charcoal mb-6">Our Story</h1>
      <div className="prose prose-charcoal max-w-none space-y-6 text-charcoal/70 leading-relaxed">
        <p>
          Founded in 2018, Luxe & Co began with a simple belief: that everyday essentials deserve the same
          attention to quality as luxury goods. What started as a small curation of premium wardrobe staples
          has grown into a full lifestyle brand serving discerning customers worldwide.
        </p>
        <p>
          Every product in our collection is selected for its craftsmanship, material integrity, and timeless
          design. We partner directly with artisans and ethical manufacturers who share our commitment to
          sustainability and fair labor practices.
        </p>
        <h2 id="sustainability" className="font-serif text-2xl text-charcoal pt-8">Sustainability</h2>
        <p>
          We believe luxury and responsibility go hand in hand. From GOTS-certified organic cotton to
          vegetable-tanned leathers, we prioritize materials and processes that minimize environmental impact.
          Our packaging is 100% recyclable, and we offset carbon emissions on every shipment.
        </p>
        <h2 id="careers" className="font-serif text-2xl text-charcoal pt-8">Careers</h2>
        <p>
          We are always looking for passionate individuals to join our team. If you share our values of
          quality, integrity, and customer obsession, we would love to hear from you.
        </p>
        <Link href="/contact" className="inline-block text-accent hover:underline mt-4">
          Get in touch →
        </Link>
      </div>
    </div>
  );
}
