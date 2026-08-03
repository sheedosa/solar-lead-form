import type { LeadValues } from './types';

/**
 * Restores partial progress after the Instagram in-app browser drops the page on
 * backgrounding — a common way to lose an otherwise-converting visitor.
 *
 * ONLY the tap answers and ZIP are stored. Name, phone, email, and consent are
 * deliberately excluded: localStorage outlives the session, and leaving someone's
 * phone number on a shared or borrowed device is not a trade worth making for a
 * marginal convenience. Consent in particular must be a fresh, deliberate act
 * every time — never restored from storage.
 */
const KEY = 'lead-progress';

type Persisted = Pick<LeadValues, 'bill' | 'zip' | 'homeowner' | 'shade' | 'roofAge' | 'timeline'>;

const FIELDS: (keyof Persisted)[] = ['bill', 'zip', 'homeowner', 'shade', 'roofAge', 'timeline'];

export function saveProgress(values: LeadValues): void {
  try {
    const subset = {} as Record<string, unknown>;
    for (const f of FIELDS) subset[f] = values[f];
    localStorage.setItem(KEY, JSON.stringify(subset));
  } catch {
    /* private browsing or quota — progress just won't survive a reload */
  }
}

export function loadProgress(): Partial<LeadValues> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    // Copy field by field so anything unexpected in storage cannot reach state.
    for (const f of FIELDS) {
      if (typeof parsed[f] === 'string') out[f] = parsed[f];
    }
    return out as Partial<LeadValues>;
  } catch {
    return {};
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to do */
  }
}
