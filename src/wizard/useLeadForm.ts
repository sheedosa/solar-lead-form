import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  emptyValues,
  LAST_STEP,
  STEP_NAMES,
  type Errors,
  type LeadField,
  type LeadValues,
  type Step,
} from './types';
import { submitLead, type SubmitState } from './submitLead';
import { qualify, type DisqualifyReason } from './qualification';
import { clearProgress, loadProgress, saveProgress } from './persistence';
import { newEventId, trackDisqualified, trackLead, trackStep } from '../analytics/pixel';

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
}

/**
 * Rendered in place of the calling party when no company name is configured.
 * Deliberately conspicuous: consent naming nobody is not consent, so this must
 * never read as finished copy.
 */
export const COMPANY_NAME_PLACEHOLDER = '[COMPANY NAME — REQUIRED]';

/** Fields validated per step, in render order — drives scroll-to-first-error. */
const STEP_FIELDS: Record<Step, LeadField[]> = {
  1: ['bill', 'zip', 'homeowner'],
  2: ['shade', 'roofAge', 'timeline'],
  3: ['name', 'phone', 'email', 'consent'],
};

function scrollTop() {
  try {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch {
    /* older browsers */
  }
}

export function useLeadForm({ companyName }: UseLeadFormOptions) {
  const [step, setStep] = useState<Step>(1);
  const [submitted, setSubmitted] = useState(false);
  const [disqualified, setDisqualified] = useState<DisqualifyReason | null>(null);
  const [values, setValues] = useState<LeadValues>(() => ({
    ...emptyValues(),
    ...loadProgress(),
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const headingRef = useRef<HTMLHeadingElement>(null);

  // One id per attempt, shared by the Pixel Lead event and the sheet row so the
  // Conversions API can dedupe against it later.
  const eventIdRef = useRef<string>(newEventId());

  useEffect(() => {
    saveProgress(values);
  }, [values]);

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

  /** Validates one field. Shared by blur-time and step-time validation so the two
   *  can never disagree about what counts as valid. */
  const validateField = useCallback((field: LeadField, v: LeadValues): string | undefined => {
    switch (field) {
      case 'bill':
        return v.bill ? undefined : 'Select your average monthly bill.';
      case 'zip':
        return /^\d{5}$/.test(v.zip) ? undefined : 'Enter a 5-digit ZIP code.';
      case 'homeowner':
        return v.homeowner ? undefined : 'Please select one.';
      case 'shade':
        return v.shade ? undefined : 'Select your roof shade.';
      case 'roofAge':
        return v.roofAge ? undefined : 'Select your roof age.';
      case 'timeline':
        return v.timeline ? undefined : 'Select a timeframe.';
      case 'name':
        return v.name.trim() ? undefined : 'Please enter your full name.';
      case 'phone':
        return v.phone.replace(/\D/g, '').length === 10
          ? undefined
          : 'Enter a valid 10-digit phone number.';
      case 'email':
        return EMAIL_RE.test(v.email.trim()) ? undefined : 'Enter a valid email address.';
      case 'consent':
        return v.consent ? undefined : 'Please check the box to continue.';
      default:
        return undefined;
    }
  }, []);

  /** Validate on blur so problems surface as the visitor leaves a field rather
   *  than all at once when they try to advance. */
  const blurField = useCallback(
    (field: LeadField) => {
      const message = validateField(field, values);
      if (!message) return;
      setErrors((e) => ({ ...e, [field]: message }));
    },
    [validateField, values],
  );

  const validateStep = useCallback(
    (target: Step): Errors => {
      const e: Errors = {};
      for (const field of STEP_FIELDS[target]) {
        const message = validateField(field, values);
        if (message) e[field] = message;
      }
      return e;
    },
    [validateField, values],
  );

  /** Field to scroll to and focus once React has committed the error state.
   *  Deliberately not requestAnimationFrame — rAF does not fire while the page is
   *  backgrounded, which is exactly the in-app-browser case this has to survive.
   *  An effect runs after commit regardless of visibility. */
  const [focusTarget, setFocusTarget] = useState<LeadField | null>(null);

  useEffect(() => {
    if (!focusTarget) return;
    const el = document.querySelector<HTMLElement>(`[data-field="${focusTarget}"]`);
    setFocusTarget(null);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const focusable = el.querySelector<HTMLElement>('input, select, button, [tabindex]') ?? el;
    focusable.focus?.({ preventScroll: true });
  }, [focusTarget]);

  /** With three questions per screen an error can render off-screen, so point the
   *  viewport and the keyboard at the first thing that failed. */
  const focusFirstError = useCallback((e: Errors, target: Step) => {
    const first = STEP_FIELDS[target].find((f) => e[f]);
    if (first) setFocusTarget(first);
  }, []);

  // Focus the heading rather than the first input on step change: on mobile an
  // autofocused input opens the keyboard over the content they need to read.
  useEffect(() => {
    headingRef.current?.focus?.();
  }, [step, submitted, disqualified]);

  const go = useCallback((n: Step) => {
    setStep(n);
    setErrors({});
    scrollTop();
    trackStep(n, STEP_NAMES[n - 1]);
  }, []);

  const disqualifyIfNeeded = useCallback((v: LeadValues): boolean => {
    const result = qualify(v);
    if (result.qualified || !result.reason) return false;
    setDisqualified(result.reason);
    trackDisqualified(result.reason);
    clearProgress();
    scrollTop();
    return true;
  }, []);

  const next = useCallback(() => {
    const e = validateStep(step);
    if (Object.keys(e).length) {
      setErrors(e);
      focusFirstError(e, step);
      return;
    }
    // Gate as soon as the answers exist, so an unqualified visitor is not walked
    // through two more screens and ad spend is not wasted on a dead lead.
    if (step === 1 && disqualifyIfNeeded(values)) return;
    go((step + 1) as Step);
  }, [validateStep, step, go, focusFirstError, disqualifyIfNeeded, values]);

  const back = useCallback(() => {
    setSubmitState('idle');
    go((step - 1) as Step);
  }, [go, step]);

  const submit = useCallback(async () => {
    const e = validateStep(LAST_STEP);
    if (Object.keys(e).length) {
      setErrors(e);
      focusFirstError(e, LAST_STEP);
      return;
    }
    if (disqualifyIfNeeded(values)) return;

    setSubmitState('submitting');
    const result = qualify(values);
    const { ok, transmitted } = await submitLead(values, companyName, {
      eventId: eventIdRef.current,
      needsReview: result.needsReview,
    });
    if (!ok) {
      setSubmitState('error');
      return;
    }
    // Only report a conversion that genuinely left the browser, and fire before
    // render so a visitor who bounces immediately still counts.
    if (transmitted) trackLead(eventIdRef.current);
    clearProgress();
    setSubmitState('idle');
    setSubmitted(true);
    scrollTop();
  }, [validateStep, values, companyName, focusFirstError, disqualifyIfNeeded]);

  const reset = useCallback(() => {
    eventIdRef.current = newEventId();
    clearProgress();
    setStep(1);
    setSubmitted(false);
    setDisqualified(null);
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

  return {
    step,
    stepName: STEP_NAMES[step - 1],
    submitted,
    disqualified,
    values,
    errors,
    submitState,
    headingRef,
    setValue,
    blurField,
    toggleConsent,
    next,
    back,
    submit,
    reset,
    tcpaText,
    firstName,
  };
}
