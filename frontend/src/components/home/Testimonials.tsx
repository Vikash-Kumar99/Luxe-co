import { Star } from 'lucide-react';

const reviews = [
  {
    quote:
      'The Merino Wool Crew Sweater is incredibly soft. The quality is exceptional, and it has become my go-to layer for every season.',
    name: 'Sarah M.',
    product: 'Merino Wool Crew Sweater',
  },
  {
    quote:
      'Luxe & Co curates pieces that feel premium without being pretentious. My Italian Leather Weekender gets compliments everywhere I travel.',
    name: 'James R.',
    product: 'Italian Leather Weekender',
  },
  {
    quote:
      'The attention to detail in packaging and delivery made the whole experience feel luxurious. Will definitely order again.',
    name: 'Elena K.',
    product: 'Cashmere Scarf',
  },
];

export function Testimonials() {
  return (
    <section className="py-20 lg:py-28 bg-warm-gray">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent mb-3">
            Patron Reviews
          </p>
          <h2 className="font-serif text-3xl lg:text-4xl text-charcoal">What Our Customers Say</h2>
          <p className="mt-3 text-charcoal/60 max-w-lg mx-auto">
            Hear from our community about their experiences with Luxe &amp; Co.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <blockquote
              key={r.name}
              className="bg-white p-8 rounded-sm border border-charcoal/5 flex flex-col"
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-accent fill-accent" />
                ))}
              </div>
              <p className="text-charcoal/80 leading-relaxed flex-1">&ldquo;{r.quote}&rdquo;</p>
              <footer className="mt-6 pt-6 border-t border-charcoal/5">
                <p className="text-sm font-medium text-charcoal">{r.name}</p>
                <p className="text-xs text-charcoal/50 mt-0.5">{r.product}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
