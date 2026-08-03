import { ChoiceCard } from '../components/ChoiceCard';
import { FieldError } from '../components/Field';
import { BILLS } from './types';
import type { useLeadForm } from './useLeadForm';

/**
 * Qualification first. The bill question is a tap, and it is the one the visitor
 * actually wants to answer, so it opens the form instead of a contact request.
 * ZIP and ownership are the two hard gates and sit here so an unqualified visitor
 * is filtered before being walked through the rest.
 */
export function Step1Qualify({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, setValue, blurField, next, headingRef } = form;

  return (
    <section className="screen" aria-label="Step 1 — Your bill">
      <h1 className="screen__title" tabIndex={-1} ref={headingRef}>
        Your electric bill
      </h1>
      <p className="screen__sub">Start with what you spend — no bills or documents needed.</p>

      <div className="group" data-field="bill">
        <div className="group-label" id="bill-label">
          Average monthly electric bill
        </div>
        <div className="choice-grid choice-grid--bill" role="radiogroup" aria-labelledby="bill-label">
          {BILLS.map((opt) => (
            <ChoiceCard
              key={opt}
              minHeight={58}
              selected={values.bill === opt}
              onClick={() => setValue('bill', opt)}
            >
              {opt}
            </ChoiceCard>
          ))}
        </div>
        <FieldError message={errors.bill} />
      </div>

      <div className="field" data-field="zip">
        <label className="field__label" htmlFor="lead-zip">
          ZIP code
        </label>
        <input
          id="lead-zip"
          className="input"
          name="zip"
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="77002"
          maxLength={5}
          value={values.zip}
          aria-invalid={errors.zip ? true : undefined}
          aria-describedby={errors.zip ? 'lead-zip-error' : undefined}
          onChange={(e) => setValue('zip', e.target.value.replace(/\D/g, '').slice(0, 5))}
          onBlur={() => blurField('zip')}
        />
        <FieldError id="lead-zip-error" message={errors.zip} />
      </div>

      <div className="group" data-field="homeowner">
        <div className="group-label" id="homeowner-label">
          Do you own this home?
        </div>
        <div
          className="choice-grid choice-grid--pair"
          role="radiogroup"
          aria-labelledby="homeowner-label"
        >
          {(['Yes', 'No'] as const).map((opt) => (
            <ChoiceCard
              key={opt}
              row
              minHeight={52}
              selected={values.homeowner === opt}
              onClick={() => setValue('homeowner', opt)}
            >
              {opt}
            </ChoiceCard>
          ))}
        </div>
        <FieldError message={errors.homeowner} />
      </div>

      <div className="actions">
        <button type="button" className="btn-primary" onClick={next}>
          Continue
        </button>
      </div>
    </section>
  );
}
