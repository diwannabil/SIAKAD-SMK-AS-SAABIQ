import { Loader2 } from 'lucide-react';

export function InlineLoader({ label = 'Memuat...' }) {
  return (
    <div className="flex items-center gap-2 text-sm text-ink-400">
      <Loader2 className="h-4 w-4 animate-spin text-gold-500" />
      {label}
    </div>
  );
}

export function TableLoader({ rows = 5 }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex animate-pulse items-center gap-4">
          <div className="h-9 w-9 rounded-full bg-ink-100" />
          <div className="h-3 flex-1 rounded bg-ink-100" />
          <div className="hidden h-3 w-24 rounded bg-ink-100 sm:block" />
          <div className="h-3 w-16 rounded bg-ink-100" />
        </div>
      ))}
    </div>
  );
}

export default function PageLoader({ label = 'Memuat data...' }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-gold-200" />
        <Loader2 className="h-7 w-7 animate-spin text-gold-500" />
      </div>
      <p className="text-sm font-medium text-ink-400">{label}</p>
    </div>
  );
}
