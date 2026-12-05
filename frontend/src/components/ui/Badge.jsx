const TONES = {
  gold: 'bg-gold-100 text-gold-800',
  dark: 'bg-ink-900 text-gold-300',
  green: 'bg-emerald-50 text-emerald-700',
  red: 'bg-red-50 text-red-700',
  blue: 'bg-sky-50 text-sky-700',
  gray: 'bg-ink-100 text-ink-600',
  purple: 'bg-violet-50 text-violet-700',
};

export default function Badge({ tone = 'gray', children, className = '', dot = false }) {
  const dotColor = {
    gold: 'bg-gold-500',
    dark: 'bg-gold-400',
    green: 'bg-emerald-500',
    red: 'bg-red-500',
    blue: 'bg-sky-500',
    gray: 'bg-ink-400',
    purple: 'bg-violet-500',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        TONES[tone] || TONES.gray
      } ${className}`}
    >
      {dot ? <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} /> : null}
      {children}
    </span>
  );
}
