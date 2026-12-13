import { Button } from '@/shared/ui/Button';

export default function Pagination({ page, totalPages, onChange }) {
  const count = Math.min(5, totalPages);
  const first = Math.max(1, Math.min(page - 2, totalPages - count + 1));
  const pages = Array.from({ length: count }, (_, index) => first + index);

  return (
    <nav aria-label="Halaman hasil pencarian" className="mt-6 flex items-center justify-center gap-1 sm:gap-2">
      <Button variant="ghost" aria-label="Halaman sebelumnya" disabled={page === 1}
        onClick={() => onChange(page - 1)}>
        <span aria-hidden="true">←</span>
        <span className="hidden sm:inline">Sebelumnya</span>
      </Button>
      {pages.map((number) => (
        <Button key={number} variant={page === number ? 'primary' : 'ghost'}
          aria-label={`Halaman ${number}`} aria-current={page === number ? 'page' : undefined}
          onClick={() => onChange(number)}>
          {number}
        </Button>
      ))}
      <Button variant="ghost" aria-label="Halaman berikutnya" disabled={page === totalPages}
        onClick={() => onChange(page + 1)}>
        <span className="hidden sm:inline">Berikutnya</span>
        <span aria-hidden="true">→</span>
      </Button>
    </nav>
  );
}
