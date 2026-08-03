/**
 * Meta Pixel wrapper.
 *
 * Every function here is a no-op unless VITE_META_PIXEL_ID is set, so builds
 * without an ID make zero network calls to Meta. That keeps the public demo free
 * of third-party tracking until the ID is deliberately supplied.
 */

const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined;

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export function isPixelEnabled(): boolean {
  return Boolean(PIXEL_ID);
}

/**
 * Stable per-visit id shared by the browser Pixel and the sheet row. When the
 * Conversions API is added server-side it can send the same id, and Meta will
 * dedupe the two reports instead of counting the lead twice.
 */
export function newEventId(): string {
  const c = globalThis.crypto;
  if (c && 'randomUUID' in c) return c.randomUUID();
  return 'evt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

/** Injects the Pixel snippet and fires the initial PageView. Safe to call twice. */
export function initPixel(): void {
  if (!PIXEL_ID || typeof window === 'undefined' || window.fbq) return;

  const fbq: Fbq = function (...args: unknown[]) {
    // Before the remote script loads, calls buffer on the queue it later drains.
    const self = window.fbq as Fbq;
    if (self.queue) self.queue.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');
}

function track(kind: 'track' | 'trackCustom', event: string, params?: Record<string, unknown>) {
  if (!PIXEL_ID || typeof window === 'undefined' || !window.fbq) return;
  window.fbq(kind, event, params ?? {});
}

/** Step advance. Custom rather than standard — Meta has no built-in for this. */
export function trackStep(step: number, name: string): void {
  track('trackCustom', 'FormStep', { step, step_name: name });
}

/**
 * The event the ad campaign optimises against. `eventID` (Meta's spelling) is what
 * the Conversions API deduplicates on.
 */
export function trackLead(eventId: string, params?: Record<string, unknown>): void {
  if (!PIXEL_ID || typeof window === 'undefined' || !window.fbq) return;
  window.fbq('track', 'Lead', params ?? {}, { eventID: eventId });
}

/** Doubles as the source for an exclusion audience. */
export function trackDisqualified(reason: string): void {
  track('trackCustom', 'Disqualified', { reason });
}
