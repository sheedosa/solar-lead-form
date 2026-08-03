export const BILLS = ['Under $100', '$100–150', '$150–250', '$250–350', '$350+'] as const;

export const ROOFS = ['0–10 yrs', '10–20 yrs', '20+ yrs', 'Not sure'] as const;

export const SHADES = ['No Shade', 'Partial Shade', 'Heavy Shade'] as const;

/**
 * Purchase-intent signal. Doubles as the "interested in solar" qualifier — the
 * criteria list one, and self-reported timing is a better proxy than a yes/no
 * question nobody answers honestly. Also gives sales a prioritisation order.
 */
export const TIMELINES = ['ASAP', '1–3 months', '3–6 months', 'Just researching'] as const;

/**
 * Named only in the affiliation disclaimer, not in the form itself — the utility
 * dropdown was removed (see qualification.ts). Kept because the ad creative these
 * pages receive traffic from may name a utility in plain text, which is what
 * COMPLIANCE.md requires the disclaimer for.
 */
export const DISCLAIMED_UTILITIES = [
  'CenterPoint Energy',
  'Oncor',
  'AEP Texas',
  'Texas-New Mexico Power',
] as const;

export const STEP_NAMES = ['Your bill', 'Your roof', 'Your details'] as const;

export interface LeadValues {
  // Step 1 — qualification
  bill: string;
  zip: string;
  homeowner: '' | 'Yes' | 'No';
  // Step 2 — roof and intent
  shade: string;
  roofAge: string;
  timeline: string;
  // Step 3 — contact
  name: string;
  phone: string;
  email: string;
  consent: boolean;
}

export type LeadField = keyof LeadValues;

export type Errors = Partial<Record<LeadField, string>>;

export type Step = 1 | 2 | 3;

export const LAST_STEP: Step = 3;

export function emptyValues(): LeadValues {
  return {
    bill: '',
    zip: '',
    homeowner: '',
    shade: '',
    roofAge: '',
    timeline: '',
    name: '',
    phone: '',
    email: '',
    consent: false,
  };
}
