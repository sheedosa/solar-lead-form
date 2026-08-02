import type { LeadValues } from './types';

export type SubmitState = 'idle' | 'submitting' | 'error';

export interface LeadPayload {
  submittedAt: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  homeowner: string;
  utility: string;
  bill: string;
  shade: string;
  roofAge: string;
  consent: boolean;
}

export function buildPayload(v: LeadValues): LeadPayload {
  return {
    submittedAt: new Date().toISOString(),
    name: v.name.trim(),
    email: v.email.trim(),
    phone: '+1' + v.phone.replace(/\D/g, ''),
    street: v.street.trim(),
    city: v.city.trim(),
    state: v.state,
    zip: v.zip,
    homeowner: v.homeowner,
    utility: v.utility,
    bill: v.bill,
    shade: v.shade,
    roofAge: v.roofAge,
    consent: v.consent,
  };
}

/**
 * POSTs the lead to the Google Apps Script web app bound to the lead sheet.
 *
 * The body is sent as `text/plain` on purpose: that keeps it a CORS "simple
 * request", so the browser skips the preflight OPTIONS that Apps Script web
 * apps cannot answer. `Code.gs` parses `e.postData.contents` as JSON.
 */
export async function submitLead(
  values: LeadValues,
  companyName: string | null,
): Promise<boolean> {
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
    return true;
  }

  // No endpoint configured: nowhere to send it. Report success so the success
  // screen renders; nothing is transmitted or stored.
  if (!endpoint) {
    console.info('[demo mode] VITE_LEAD_ENDPOINT is not set — lead was not sent anywhere.');
    return true;
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(buildPayload(values)),
      redirect: 'follow',
    });
    if (!res.ok) {
      console.error('Lead submission failed with status', res.status);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Lead submission failed', err);
    return false;
  }
}
