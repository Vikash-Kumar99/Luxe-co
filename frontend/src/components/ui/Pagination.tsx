'use client';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1
  );

  return (
    <nav aria-label="Pagination" className="flex justify-center gap-1 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-2 text-sm text-charcoal/70 hover:text-charcoal disabled:opacity-30"
        aria-label="Previous page"
      >
        Previous
      </button>
      {pages.map((page, i) => {
        const showEllipsis = i > 0 && page - pages[i - 1] > 1;
        return (
          <span key={page} className="flex items-center">
            {showEllipsis && <span className="px-2 text-charcoal/30">...</span>}
            <button
              onClick={() => onPageChange(page)}
              className={`min-w-[36px] px-3 py-2 text-sm rounded-sm transition-colors ${
                page === currentPage
                  ? 'bg-charcoal text-cream'
                  : 'text-charcoal/70 hover:bg-charcoal/5'
              }`}
              aria-label={`Page ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          </span>
        );
      })}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-2 text-sm text-charcoal/70 hover:text-charcoal disabled:opacity-30"
        aria-label="Next page"
      >
        Next
      </button>
    </nav>
  );
}
