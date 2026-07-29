export const STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID',
  'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO',
  'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA',
  'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
] as const;

export const UTILITIES = [
  'CenterPoint Energy',
  'Oncor',
  'AEP Texas',
  'Texas-New Mexico Power',
  'Other',
] as const;

export const BILLS = ['Under $100', '$100–150', '$150–250', '$250–350', '$350+'] as const;

export const ROOFS = ['0–10 yrs', '10–20 yrs', '20+ yrs', 'Not sure'] as const;

export const SHADES = ['No Shade', 'Partial Shade', 'Heavy Shade'] as const;

export const STEP_NAMES = ['Contact', 'Property', 'Qualification', 'Consent'] as const;

export interface LeadValues {
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  homeowner: '' | 'Yes' | 'No';
  utility: string;
  bill: string;
  shade: string;
  roofAge: string;
  consent: boolean;
}

export type LeadField = keyof LeadValues;

export type Errors = Partial<Record<LeadField, string>>;

export type Step = 1 | 2 | 3 | 4;

export function emptyValues(): LeadValues {
  return {
    name: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: 'TX',
    zip: '',
    homeowner: '',
    utility: '',
    bill: '',
    shade: '',
    roofAge: '',
    consent: false,
  };
}
