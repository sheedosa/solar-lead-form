import { InfoIcon } from '../components/Icons';
import { DISQUALIFY_COPY, type DisqualifyReason } from './qualification';

/**
 * Dead end for leads that cannot be served, replacing the old inline error. Ends
 * the flow honestly and early rather than collecting contact details for someone
 * nobody can sell to — and the Disqualified pixel event it fires doubles as an
 * exclusion audience, so the next campaign stops paying for these clicks.
 */
export function DisqualifiedScreen({
  reason,
  onReset,
}: {
  reason: DisqualifyReason;
  onReset: () => void;
}) {
  const { title, body } = DISQUALIFY_COPY[reason];

  return (
    <section className="screen" aria-label="Not eligible">
      <div className="dq">
        <div className="dq__icon">
          <InfoIcon />
        </div>
        <h1 className="screen__title">{title}</h1>
        <p className="screen__sub">{body}</p>
      </div>
      <div className="success__reset">
        <button type="button" className="btn-link" onClick={onReset}>
          Start over
        </button>
      </div>
    </section>
  );
}
