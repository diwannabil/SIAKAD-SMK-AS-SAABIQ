import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const STYLES = {
  success: {
    wrapper: 'border-emerald-200 bg-white',
    icon: 'bg-emerald-50 text-emerald-600',
    bar: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
  error: {
    wrapper: 'border-red-200 bg-white',
    icon: 'bg-red-50 text-red-600',
    bar: 'bg-red-500',
    Icon: AlertCircle,
  },
  info: {
    wrapper: 'border-gold-200 bg-white',
    icon: 'bg-gold-50 text-gold-600',
    bar: 'bg-gold-400',
    Icon: Info,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (type, message) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((current) => [...current, { id, type, message }]);
      window.setTimeout(() => remove(id), 5000);
    },
    [remove]
  );

  const toast = useMemo(
    () => ({
      success: (message) => push('success', message),
      error: (message) => push('error', message),
      info: (message) => push('info', message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:top-6">
        {toasts.map((item) => {
          const style = STYLES[item.type] || STYLES.info;
          const Icon = style.Icon;
          return (
            <div
              key={item.id}
              className={`pointer-events-auto relative flex animate-toast-in items-start gap-3 overflow-hidden rounded-2xl border p-3.5 pr-9 shadow-lift ${style.wrapper}`}
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.icon}`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="pt-1 text-[13px] font-medium leading-snug text-ink-700">{item.message}</p>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="absolute right-2.5 top-2.5 rounded-md p-1 text-ink-300 transition hover:bg-ink-100 hover:text-ink-700"
                aria-label="Tutup notifikasi"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast harus dipakai di dalam ToastProvider.');
  return context;
}
