import { getAttribution } from '../analytics/attribution';
import type { LeadValues } from './types';

export type SubmitState = 'idle' | 'submitting' | 'error';

export interface SubmitMeta {
  /** Shared with the Pixel Lead event so the Conversions API can dedupe. */
  eventId: string;
  /** True when the ZIP was not on the service-area allowlist — see qualification.ts. */
  needsReview: boolean;
}

export function buildPayload(v: LeadValues, meta: SubmitMeta) {
  const attribution = getAttribution();
  return {
    submittedAt: new Date().toISOString(),
    eventId: meta.eventId,
    needsReview: meta.needsReview ? 'REVIEW' : '',
    name: v.name.trim(),
    email: v.email.trim(),
    phone: '+1' + v.phone.replace(/\D/g, ''),
    zip: v.zip,
    homeowner: v.homeowner,
    bill: v.bill,
    shade: v.shade,
    roofAge: v.roofAge,
    timeline: v.timeline,
    consent: v.consent,
    fbclid: attribution.fbclid ?? '',
    utmSource: attribution.utm_source ?? '',
    utmMedium: attribution.utm_medium ?? '',
    utmCampaign: attribution.utm_campaign ?? '',
    utmContent: attribution.utm_content ?? '',
    utmTerm: attribution.utm_term ?? '',
    referrer: attribution.referrer ?? '',
    landingPage: attribution.landingPage ?? '',
  };
}

/**
 * POSTs the lead to the Google Apps Script web app bound to the lead sheet.
 *
 * The body is sent as `text/plain` on purpose: that keeps it a CORS "simple
 * request", so the browser skips the preflight OPTIONS that Apps Script web apps
 * cannot answer. `Code.gs` parses `e.postData.contents` as JSON.
 */
export interface SubmitResult {
  /** Whether the flow may advance to the success screen. */
  ok: boolean;
  /**
   * Whether a lead actually left the browser. False in demo mode. The Pixel
   * `Lead` event keys off this rather than `ok`, so a build with a Pixel ID but
   * no companyName cannot report conversions that were never captured.
   */
  transmitted: boolean;
}

export async function submitLead(
  values: LeadValues,
  companyName: string | null,
  meta: SubmitMeta,
): Promise<SubmitResult> {
  const endpoint = import.meta.env.VITE_LEAD_ENDPOINT;

  // Hard guard, independent of endpoint configuration. Without a company name the
  // consent the visitor just agreed to names no calling party, so it authorizes
  // nobody to contact them. Storing a lead against that is worse than storing
  // nothing — see COMPLIANCE.md.
  if (!companyName) {
    console.info(
      '[demo mode] No companyName configured, so the TCPA consent names no calling ' +
        'party. Refusing to transmit the lead. Pass companyName to App to enable ' +
        'submission.',
    );
    return { ok: true, transmitted: false };
  }

  // No endpoint configured: nowhere to send it. Report success so the success
  // screen renders; nothing is transmitted or stored.
  if (!endpoint) {
    console.info('[demo mode] VITE_LEAD_ENDPOINT is not set — lead was not sent anywhere.');
    return { ok: true, transmitted: false };
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(buildPayload(values, meta)),
      redirect: 'follow',
    });
    if (!res.ok) {
      console.error('Lead submission failed with status', res.status);
      return { ok: false, transmitted: false };
    }
    return { ok: true, transmitted: true };
  } catch (err) {
    console.error('Lead submission failed', err);
    return { ok: false, transmitted: false };
  }
}
