import { ChoiceCard } from '../components/ChoiceCard';
import { Field, FieldError } from '../components/Field';
import { InfoIcon } from '../components/Icons';
import { Select } from '../components/Select';
import { STATES, UTILITIES } from './types';
import type { useLeadForm } from './useLeadForm';

export function Step2Property({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, setValue, next, back, showOwnerNote } = form;

  return (
    <section className="screen" aria-label="Step 2 — Property">
      <h1 className="screen__title">Your property</h1>
      <p className="screen__sub">Solar design starts with your address and utility.</p>

      <Field
        id="lead-street"
        label="Street address"
        name="street"
        type="text"
        autoComplete="address-line1"
        placeholder="1200 Travis St"
        value={values.street}
        error={errors.street}
        onChange={(e) => setValue('street', e.target.value)}
      />
      <Field
        id="lead-city"
        label="City"
        name="city"
        type="text"
        autoComplete="address-level2"
        placeholder="Houston"
        value={values.city}
        error={errors.city}
        onChange={(e) => setValue('city', e.target.value)}
      />

      <div className="grid-2">
        <Select
          id="lead-state"
          label="State"
          name="state"
          autoComplete="address-level1"
          value={values.state}
          error={errors.state}
          onChange={(e) => setValue('state', e.target.value)}
        >
          {STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </Select>

        <div>
          <label className="field__label" htmlFor="lead-zip">
            ZIP
          </label>
          <input
            id="lead-zip"
            className="input"
            name="zip"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="77002"
            value={values.zip}
            aria-invalid={errors.zip ? true : undefined}
            aria-describedby={errors.zip ? 'lead-zip-error' : undefined}
            onChange={(e) => setValue('zip', e.target.value.replace(/\D/g, '').slice(0, 5))}
          />
          <FieldError id="lead-zip-error" message={errors.zip} />
        </div>
      </div>

      <div className="field">
        <div className="group-label" id="homeowner-label">
          Do you own this home?
        </div>
        <div className="choice-grid choice-grid--pair" role="radiogroup" aria-labelledby="homeowner-label">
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
        {showOwnerNote && (
          <div className="note">
            <InfoIcon />
            <span>
              Heads up — solar installation requires home ownership. If you rent, the property
              owner will need to approve and sign, or ask us about community solar options.
            </span>
          </div>
        )}
        <FieldError message={errors.homeowner} />
      </div>

      <div className="field">
        <Select
          id="lead-utility"
          label="Utility provider"
          name="utility"
          value={values.utility}
          error={errors.utility}
          onChange={(e) => setValue('utility', e.target.value)}
        >
          <option value="">Select your utility</option>
          {UTILITIES.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions">
        <button type="button" className="btn-back" onClick={back}>
          Back
        </button>
        <button type="button" className="btn-primary" onClick={next}>
          Continue
        </button>
      </div>
    </section>
  );
}
