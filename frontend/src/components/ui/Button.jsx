import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-gold-400 text-ink-950 shadow-gold hover:bg-gold-300 focus-visible:ring-gold-300 disabled:hover:bg-gold-400',
  dark: 'bg-ink-900 text-white hover:bg-ink-800 focus-visible:ring-ink-400',
  outline:
    'border border-ink-200 bg-white text-ink-700 hover:border-ink-300 hover:bg-ink-50 focus-visible:ring-ink-200',
  ghost: 'text-ink-500 hover:bg-ink-100 hover:text-ink-900 focus-visible:ring-ink-200',
  danger: 'bg-red-600 text-white hover:bg-red-500 focus-visible:ring-red-300',
  dangerSoft:
    'border border-red-100 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-200',
  goldSoft:
    'border border-gold-200 bg-gold-50 text-gold-800 hover:bg-gold-100 focus-visible:ring-gold-200',
};

const SIZES = {
  xs: 'h-8 gap-1.5 rounded-lg px-2.5 text-[11px]',
  sm: 'h-9 gap-1.5 rounded-xl px-3 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm',
  icon: 'h-9 w-9 rounded-xl',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  children,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={loading || props.disabled}
      className={`inline-flex select-none items-center justify-center font-semibold outline-none transition-all duration-200 focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className="h-4 w-4" />
      ) : null}
      {children}
    </button>
  );
}
