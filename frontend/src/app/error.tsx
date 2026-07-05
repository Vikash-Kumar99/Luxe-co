'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="font-serif text-2xl text-charcoal mb-2">Something went wrong</h1>
      <p className="text-charcoal/60 mb-8 max-w-md">{error.message || 'An unexpected error occurred.'}</p>
      <button
        onClick={reset}
        className="bg-accent text-white px-6 py-3 text-sm font-medium uppercase tracking-wider hover:bg-accent/90 transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
