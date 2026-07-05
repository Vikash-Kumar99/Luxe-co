import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Not Found',
};

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-serif text-charcoal/20 mb-4">404</p>
      <h1 className="font-serif text-2xl text-charcoal mb-2">Page Not Found</h1>
      <p className="text-charcoal/60 mb-8">The page you are looking for does not exist.</p>
      <a href="/" className="bg-accent text-white px-6 py-3 text-sm font-medium uppercase tracking-wider hover:bg-accent/90 transition-colors">
        Back to Home
      </a>
    </div>
  );
}
