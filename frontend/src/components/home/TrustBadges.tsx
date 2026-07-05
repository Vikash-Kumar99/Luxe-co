import { Shield, Truck, Award, Sparkles } from 'lucide-react';

const badges = [
  { icon: Sparkles, title: '100% Authentic', desc: 'Verified premium quality' },
  { icon: Award, title: 'Master Craftsmanship', desc: 'Artisan & heritage brands' },
  { icon: Truck, title: 'Secure Delivery', desc: 'Tracked shipping nationwide' },
  { icon: Shield, title: 'Protected Checkout', desc: 'Safe & encrypted payments' },
];

export function TrustBadges() {
  return (
    <section className="bg-white border-y border-charcoal/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {badges.map((b) => (
            <div key={b.title} className="flex flex-col sm:flex-row items-center sm:items-start gap-3 text-center sm:text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/10">
                <b.icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-semibold text-charcoal">{b.title}</p>
                <p className="text-xs text-charcoal/50 mt-0.5">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
