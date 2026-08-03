import { Field, FieldError } from '../components/Field';
import { CheckIcon, LockIcon } from '../components/Icons';
import { fmtPhone, type useLeadForm } from './useLeadForm';

/**
 * Contact details last, once the visitor has answered six questions and has some
 * investment in finishing. Consent sits directly above the submit button rather
 * than on a screen of its own — fewer steps, and adjacency to the submit control
 * is the more conventional TCPA placement.
 */
export function Step3Contact({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, setValue, blurField, toggleConsent, submit, back, tcpaText, submitState, headingRef } =
    form;
  const submitting = submitState === 'submitting';

  return (
    <section className="screen" aria-label="Step 3 — Your details">
      <h1 className="screen__title" tabIndex={-1} ref={headingRef}>
        Where do we send it?
      </h1>
      <p className="screen__sub">Your estimate is free, and there is no obligation.</p>

      <div data-field="name">
        <Field
          id="lead-name"
          label="Full name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Jane Rodriguez"
          value={values.name}
          error={errors.name}
          onChange={(e) => setValue('name', e.target.value)}
          onBlur={() => blurField('name')}
        />
      </div>
      <div data-field="phone">
        <Field
          id="lead-phone"
          label="Mobile phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="(832) 884-7302"
          value={values.phone}
          error={errors.phone}
          onChange={(e) => setValue('phone', fmtPhone(e.target.value))}
          onBlur={() => blurField('phone')}
        />
      </div>
      <div data-field="email">
        <Field
          id="lead-email"
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="jane@example.com"
          value={values.email}
          error={errors.email}
          onChange={(e) => setValue('email', e.target.value)}
          onBlur={() => blurField('email')}
        />
      </div>

      <div data-field="consent">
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
      </div>

      <div className="actions">
        <button type="button" className="btn-back" onClick={back} disabled={submitting}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={submit} disabled={submitting}>
          {submitting ? 'Sending…' : 'Get my free estimate'}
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
