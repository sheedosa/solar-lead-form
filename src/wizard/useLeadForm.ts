import { useCallback, useMemo, useState } from 'react';
import {
  emptyValues,
  STEP_NAMES,
  type Errors,
  type LeadField,
  type LeadValues,
  type Step,
} from './types';
import { submitLead, type SubmitState } from './submitLead';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Progressive US phone mask: `(832) 884-7302`. Drops a leading country-code 1. */
export function fmtPhone(raw: string): string {
  let d = raw.replace(/\D/g, '');
  if (d.length > 10 && d[0] === '1') d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length > 6) return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
  if (d.length > 3) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
  if (d.length > 0) return '(' + d;
  return '';
}

export interface UseLeadFormOptions {
  /** Null until a legal entity is supplied — see COMPLIANCE.md. */
  companyName: string | null;
  /** When true, answering "No" to home ownership hard-blocks step 2. */
  requireOwnership: boolean;
}

/**
 * Rendered in place of the calling party when no company name is configured.
 * Deliberately conspicuous: consent naming nobody is not consent, so this must
 * never read as finished copy.
 */
export const COMPANY_NAME_PLACEHOLDER = '[COMPANY NAME — REQUIRED]';

function scrollTop() {
  try {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    /* jsdom / older browsers */
  }
}

export function useLeadForm({ companyName, requireOwnership }: UseLeadFormOptions) {
  const [step, setStep] = useState<Step>(1);
  const [submitted, setSubmitted] = useState(false);
  const [values, setValues] = useState<LeadValues>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  const setValue = useCallback((field: LeadField, value: string | boolean) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => {
      if (e[field] === undefined) return e;
      const next = { ...e };
      delete next[field];
      return next;
    });
  }, []);

  const toggleConsent = useCallback(() => {
    setValues((v) => ({ ...v, consent: !v.consent }));
    setErrors((e) => {
      if (e.consent === undefined) return e;
      const next = { ...e };
      delete next.consent;
      return next;
    });
  }, []);

  const validate = useCallback(
    (target: Step): Errors => {
      const v = values;
      const e: Errors = {};
      if (target === 1) {
        if (!v.name.trim()) e.name = 'Please enter your full name.';
        if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
        if (v.phone.replace(/\D/g, '').length !== 10)
          e.phone = 'Enter a valid 10-digit phone number.';
      }
      if (target === 2) {
        if (!v.street.trim()) e.street = 'Street address is required.';
        if (!v.city.trim()) e.city = 'City is required.';
        if (!v.state) e.state = 'Select a state.';
        if (!/^\d{5}$/.test(v.zip)) e.zip = 'Enter a 5-digit ZIP code.';
        if (!v.homeowner) e.homeowner = 'Please select one.';
        else if (v.homeowner === 'No' && requireOwnership)
          e.homeowner = 'Solar installation requires home ownership.';
        if (!v.utility) e.utility = 'Select your utility provider.';
      }
      if (target === 3) {
        if (!v.bill) e.bill = 'Select your average monthly bill.';
        if (!v.shade) e.shade = 'Select your roof shade.';
        if (!v.roofAge) e.roofAge = 'Select your roof age.';
      }
      if (target === 4) {
        if (!v.consent) e.consent = 'Please check the box to continue.';
      }
      return e;
    },
    [values, requireOwnership],
  );

  const go = useCallback((n: Step) => {
    setStep(n);
    setErrors({});
    scrollTop();
  }, []);

  const next = useCallback(() => {
    const e = validate(step);
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    go((step + 1) as Step);
  }, [validate, step, go]);

  const back = useCallback(() => {
    setSubmitState('idle');
    go((step - 1) as Step);
  }, [go, step]);

  const submit = useCallback(async () => {
    const e = validate(4);
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setSubmitState('submitting');
    const ok = await submitLead(values, companyName);
    if (!ok) {
      setSubmitState('error');
      return;
    }
    setSubmitState('idle');
    setSubmitted(true);
    scrollTop();
  }, [validate, values, companyName]);

  const reset = useCallback(() => {
    setStep(1);
    setSubmitted(false);
    setValues(emptyValues());
    setErrors({});
    setSubmitState('idle');
    scrollTop();
  }, []);

  const tcpaText = useMemo(
    () =>
      'By checking this box, I expressly consent to receive marketing calls, text messages, and emails from ' +
      (companyName ?? COMPANY_NAME_PLACEHOLDER) +
      ' and its partners at the phone number and email I provided — including messages sent using an autodialer or prerecorded voice. I understand consent is not a condition of any purchase, and message & data rates may apply. Reply STOP to opt out at any time.',
    [companyName],
  );

  const firstName = values.name.trim().split(/\s+/)[0] || 'neighbor';

  const utilityLine =
    values.utility && values.utility !== 'Other'
      ? 'We review your roof, shade, and ' + values.utility + ' rates'
      : 'We review your roof, shade, and utility rates';

  return {
    step,
    stepName: STEP_NAMES[step - 1],
    submitted,
    values,
    errors,
    submitState,
    setValue,
    toggleConsent,
    next,
    back,
    submit,
    reset,
    showOwnerNote: values.homeowner === 'No',
    tcpaText,
    firstName,
    utilityLine,
  };
}
