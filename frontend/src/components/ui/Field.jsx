import { useId } from 'react';

function FieldShell({ label, hint, error, htmlFor, required, className = '', children }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="label">
          {label}
          {required ? <span className="ml-0.5 text-red-500">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1.5 text-[11px] font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-[11px] leading-relaxed text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ label, hint, error, required, className = '', ...props }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} required={required}>
      <input
        id={id}
        required={required}
        className={`input-base ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : ''
        } ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

export function Select({ label, hint, error, required, options = [], className = '', children, ...props }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} required={required}>
      <select
        id={id}
        required={required}
        className={`input-base appearance-none bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2371717A' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3E%3C/svg%3E")] bg-[length:18px_18px] bg-[right_12px_center] bg-no-repeat pr-10 ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : ''
        } ${className}`}
        {...props}
      >
        {children ||
          options.map((option) => {
            const value = typeof option === 'string' ? option : option.value;
            const text = typeof option === 'string' ? option : option.label;
            return (
              <option key={value} value={value}>
                {text}
              </option>
            );
          })}
      </select>
    </FieldShell>
  );
}

export function Textarea({ label, hint, error, required, className = '', rows = 3, ...props }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} required={required}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        className={`input-base resize-none ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : ''
        } ${className}`}
        {...props}
      />
    </FieldShell>
  );
}
