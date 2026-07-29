import type { ReactNode } from 'react';

interface ChoiceCardProps {
  selected: boolean;
  /** Matches the prototype's per-use minHeight: bill 58, roof 52, shade 92, homeowner 52. */
  minHeight: number;
  /** Yes/No pair lays its content out horizontally. */
  row?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function ChoiceCard({ selected, minHeight, row, onClick, children }: ChoiceCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={
        'choice' + (row ? ' choice--row' : '') + (selected ? ' choice--selected' : '')
      }
      style={{ minHeight: `${minHeight}px` }}
    >
      {children}
    </button>
  );
}
