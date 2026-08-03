/**
 * Lead qualification gate.
 *
 * A lead qualifies only if: homeowner, in the Houston service area, and not in a
 * restrictive electric co-op territory.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * YOU MUST POPULATE THE TWO LISTS BELOW. They ship empty on purpose.
 *
 * These were not pre-filled from general knowledge because a wrong ZIP is an
 * invisible, expensive failure: it turns away a real Houston homeowner you paid
 * an ad click for, and nothing in the funnel reports it. Source them from your
 * own service-area map and co-op territory maps.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Note on the named co-ops: Pedernales serves the Hill Country around Austin,
 * CoServ covers Denton/Collin in DFW, and Bluebonnet covers Bastrop/Lee/Fayette
 * between Austin and Houston. None of them serve Harris County. The co-ops that
 * actually border Houston metro are different — Sam Houston to the northeast,
 * San Bernard to the southwest, Wharton County, MidSouth. Verify before filling
 * in EXCLUDED_ZIPS.
 */

/** Houston-metro ZIPs you serve. Empty = no allowlist check (see qualify). */
export const SERVICE_ZIPS = new Set<string>([
  // '77002', '77003', …
]);

/** Co-op territory ZIPs. A match here is a hard disqualification. */
export const EXCLUDED_ZIPS = new Set<string>([
  // '77445', …
]);

/**
 * When false (default) a ZIP missing from SERVICE_ZIPS still converts, and the
 * lead is flagged `needs_review` instead. Failing open is deliberate: rejecting a
 * genuine lead because the allowlist is incomplete costs money silently, while
 * reviewing a flagged row costs a minute. Flip to true once you trust the list.
 */
export const STRICT_SERVICE_AREA = false;

export type DisqualifyReason = 'renter' | 'coop-territory' | 'out-of-area';

export interface Qualification {
  qualified: boolean;
  reason?: DisqualifyReason;
  /** Passed through to the sheet so sales can triage ungated leads. */
  needsReview: boolean;
}

export const DISQUALIFY_COPY: Record<DisqualifyReason, { title: string; body: string }> = {
  renter: {
    title: 'We need the property owner',
    body: 'Solar installation has to be approved and signed by whoever owns the home. If you rent, ask your landlord to start a request — or get in touch about community solar, which works without owning the roof.',
  },
  'coop-territory': {
    title: 'Not available in your area yet',
    body: 'Your ZIP code sits in an electric cooperative territory where we cannot currently install. This changes as agreements are signed, so it is worth checking back.',
  },
  'out-of-area': {
    title: 'Outside our service area',
    body: 'We currently install around Houston, and your ZIP code falls outside that. We are expanding, so this may change.',
  },
};

export function qualifyZip(zip: string): Qualification {
  if (EXCLUDED_ZIPS.has(zip)) {
    return { qualified: false, reason: 'coop-territory', needsReview: false };
  }

  const known = SERVICE_ZIPS.has(zip);
  if (known) return { qualified: true, needsReview: false };

  // Unknown ZIP: reject only when explicitly told to. Otherwise let it through
  // flagged, so an incomplete allowlist never silently discards a real lead.
  if (STRICT_SERVICE_AREA && SERVICE_ZIPS.size > 0) {
    return { qualified: false, reason: 'out-of-area', needsReview: false };
  }
  return { qualified: true, needsReview: true };
}

export function qualify(values: { zip: string; homeowner: string }): Qualification {
  if (values.homeowner === 'No') {
    return { qualified: false, reason: 'renter', needsReview: false };
  }
  return qualifyZip(values.zip);
}
