import { FieldError } from '../components/Field';
import { CheckIcon, LockIcon } from '../components/Icons';
import type { useLeadForm } from './useLeadForm';

export function Step4Consent({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, toggleConsent, submit, back, tcpaText, submitState } = form;
  const submitting = submitState === 'submitting';

  return (
    <section className="screen" aria-label="Step 4 — Consent">
      <h1 className="screen__title">Almost done</h1>
      <p className="screen__sub">One quick consent and we'll get to work on your quote.</p>

      <div
        role="checkbox"
        aria-checked={values.consent}
        tabIndex={0}
        className="consent"
        onClick={toggleConsent}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            toggleConsent();
          }
        }}
      >
        <div className={'consent__box' + (values.consent ? ' consent__box--checked' : '')}>
          {values.consent && <CheckIcon />}
        </div>
        <span className="consent__text">{tcpaText}</span>
      </div>
      <FieldError message={errors.consent} />

      <div className="actions">
        <button type="button" className="btn-back" onClick={back} disabled={submitting}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={submitting}>
          {submitting ? 'Sending…' : 'Submit request'}
        </button>
      </div>

      {submitState === 'error' && (
        <FieldError message="Something went wrong sending your request. Please try again." />
      )}

      <div className="secure">
        <LockIcon />
        <span>Secure — your info is only used for your solar consult.</span>
      </div>
    </section>
  );
}
