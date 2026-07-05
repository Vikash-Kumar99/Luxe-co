import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'View All',
  align = 'left',
}: SectionHeaderProps) {
  const isCenter = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 mb-12 sm:flex-row sm:items-end sm:justify-between ${
        isCenter ? 'text-center sm:text-center sm:flex-col sm:items-center' : ''
      }`}
    >
      <div className={isCenter ? 'max-w-2xl mx-auto' : ''}>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent mb-3">
          {eyebrow}
        </p>
        <h2 className="font-serif text-3xl lg:text-4xl text-charcoal">{title}</h2>
        {description && (
          <p className="mt-3 text-charcoal/60 leading-relaxed">{description}</p>
        )}
      </div>
      {href && !isCenter && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80 transition-colors shrink-0"
        >
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
      {href && isCenter && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent/80 transition-colors"
        >
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
