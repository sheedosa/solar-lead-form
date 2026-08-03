import { CheckIcon } from '../components/Icons';

const BOOKING_URL = import.meta.env.VITE_BOOKING_URL as string | undefined;
const PHONE_NUMBER = import.meta.env.VITE_PHONE_NUMBER as string | undefined;

/**
 * Intent peaks here. The old version ended on a "start a new request" link, which
 * is a dead end — the CTA below converts that moment into a booked appointment or
 * a live call. Both are hidden when their env var is unset, so nothing renders
 * pointing at a URL or number that does not exist.
 */
export function SuccessScreen({ firstName, onReset }: { firstName: string; onReset: () => void }) {
  const steps = [
    'We review your roof, shade, and local rates',
    'A local solar advisor calls or texts within 1 business day',
    'You get a custom savings estimate — free, no obligation',
  ];

  return (
    <section className="screen" aria-label="Success">
      <div className="success__head">
        <div className="success__disc">
          <CheckIcon size={34} strokeWidth="3" />
        </div>
        <h1 className="success__title">Request received</h1>
        <p className="success__sub">Thanks {firstName} — your solar quote request is in.</p>
      </div>

      {(BOOKING_URL || PHONE_NUMBER) && (
        <div className="success__cta">
          <p className="success__cta-label">Want to skip the wait?</p>
          {BOOKING_URL && (
            <a className="btn-primary btn-primary--link" href={BOOKING_URL}>
              Book your consult now
            </a>
          )}
          {!BOOKING_URL && PHONE_NUMBER && (
            <a className="btn-primary btn-primary--link" href={`tel:${PHONE_NUMBER}`}>
              Call us now
            </a>
          )}
        </div>
      )}

      <div className="steps">
        {steps.map((text, i) => (
          <div className="steps__row" key={i}>
            <div className="steps__num">{i + 1}</div>
            <div className="steps__text">{text}</div>
          </div>
        ))}
      </div>

      <div className="success__reset">
        <button type="button" className="btn-link" onClick={onReset}>
          Start a new request
        </button>
      </div>
    </section>
  );
}
