const ACCENTS = {
  gold: { box: 'bg-gold-100 text-gold-700', ring: 'group-hover:ring-gold-200' },
  dark: { box: 'bg-ink-900 text-gold-300', ring: 'group-hover:ring-ink-200' },
  green: { box: 'bg-emerald-50 text-emerald-600', ring: 'group-hover:ring-emerald-100' },
  blue: { box: 'bg-sky-50 text-sky-600', ring: 'group-hover:ring-sky-100' },
  red: { box: 'bg-red-50 text-red-600', ring: 'group-hover:ring-red-100' },
};

export default function StatCard({ icon: Icon, label, value, hint, accent = 'gold' }) {
  const style = ACCENTS[accent] || ACCENTS.gold;
  return (
    <div className="card group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">{label}</p>
          <p className="mt-2 text-3xl font-extrabold leading-none tracking-tight text-ink-900">
            {value ?? '-'}
          </p>
          {hint ? <p className="mt-2 text-xs text-ink-400">{hint}</p> : null}
        </div>
        {Icon ? (
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-4 ring-transparent transition ${style.box} ${style.ring}`}
          >
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
      <span className="pointer-events-none absolute -bottom-10 -right-10 h-24 w-24 rounded-full bg-gradient-to-br from-gold-200/30 to-transparent" />
    </div>
  );
}
