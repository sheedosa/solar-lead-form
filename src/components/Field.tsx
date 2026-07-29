import type { InputHTMLAttributes } from 'react';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> {
  id: string;
  label: string;
  error?: string;
}

export function Field({ id, label, error, ...inputProps }: FieldProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="input"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...inputProps}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

/** The prototype renders this row unconditionally so the layout never jumps. */
export function FieldError({ id, message }: { id?: string; message?: string }) {
  return (
    <div className="field__error" id={id} role={message ? 'alert' : undefined}>
      {message ?? ''}
    </div>
  );
}
