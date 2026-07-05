import Link from 'next/link';
import { Metadata } from 'next';

interface StaticPageProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function StaticPage({ title, description, children }: StaticPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      <Link href="/" className="text-sm text-accent hover:underline mb-6 inline-block">
        ← Back to Home
      </Link>
      <h1 className="font-serif text-4xl text-charcoal mb-3">{title}</h1>
      {description && <p className="text-charcoal/60 mb-10">{description}</p>}
      <div className="prose prose-charcoal max-w-none space-y-4 text-charcoal/70 leading-relaxed">
        {children}
      </div>
    </div>
  );
}

export function createStaticMetadata(title: string, description: string): Metadata {
  return { title, description };
}
