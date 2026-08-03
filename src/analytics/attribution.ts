/**
 * Ad attribution capture.
 *
 * Meta appends `fbclid` to the landing URL; campaigns add `utm_*`. Both are
 * captured on first load and held for the session, because the visitor may
 * navigate or reload before submitting and the parameters only appear on the
 * first request. Without this, leads arrive in the sheet with no way to tell
 * which ad or creative produced them.
 *
 * sessionStorage, not localStorage: attribution belongs to this visit. Carrying
 * it across sessions would credit an old ad for a later organic visit.
 */

const KEY = 'lead-attribution';

const UTM_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export interface Attribution {
  fbclid?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
  landingPage?: string;
}

function read(): Attribution {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

/**
 * Reads ad parameters off the current URL and merges them into the stored set.
 * Existing values win — first touch is the one that paid for the click.
 */
export function captureAttribution(): Attribution {
  if (typeof window === 'undefined') return {};

  const stored = read();
  const params = new URLSearchParams(window.location.search);
  const incoming: Attribution = {};

  const fbclid = params.get('fbclid');
  if (fbclid) incoming.fbclid = fbclid;
  for (const key of UTM_PARAMS) {
    const value = params.get(key);
    if (value) incoming[key] = value;
  }

  if (Object.keys(incoming).length && !stored.landingPage) {
    incoming.landingPage = window.location.href;
    incoming.referrer = document.referrer || undefined;
  }

  const merged = { ...incoming, ...stored };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(merged));
  } catch {
    /* private browsing — fall through with in-memory values */
  }
  return merged;
}

export function getAttribution(): Attribution {
  return read();
}
