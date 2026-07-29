import type { ReactNode, SelectHTMLAttributes } from 'react';
import { ChevronIcon } from './Icons';
import { FieldError } from './Field';

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'className'> {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

export function Select({ id, label, error, children, ...selectProps }: SelectProps) {
  return (
    <div>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="select-wrap">
        <select
          id={id}
          className="select"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...selectProps}
        >
          {children}
        </select>
        <ChevronIcon />
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
