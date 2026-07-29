import { ChoiceCard } from '../components/ChoiceCard';
import { FieldError } from '../components/Field';
import { HeavyShadeIcon, NoShadeIcon, PartialShadeIcon } from '../components/Icons';
import { BILLS, ROOFS } from './types';
import type { useLeadForm } from './useLeadForm';

const SHADE_OPTIONS = [
  { value: 'No Shade', Icon: NoShadeIcon },
  { value: 'Partial Shade', Icon: PartialShadeIcon },
  { value: 'Heavy Shade', Icon: HeavyShadeIcon },
] as const;

export function Step3Qualification({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, setValue, next, back } = form;

  return (
    <section className="screen" aria-label="Step 3 — Qualification">
      <h1 className="screen__title">Quick qualification</h1>
      <p className="screen__sub">Three taps — no bills or documents needed.</p>

      <div style={{ marginBottom: '24px' }}>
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

      <div style={{ marginBottom: '24px' }}>
        <div className="group-label" id="shade-label">
          How shaded is your roof?
        </div>
        <div className="choice-grid choice-grid--shade" role="radiogroup" aria-labelledby="shade-label">
          {SHADE_OPTIONS.map(({ value, Icon }) => (
            <ChoiceCard
              key={value}
              minHeight={92}
              selected={values.shade === value}
              onClick={() => setValue('shade', value)}
            >
              <Icon />
              <span>{value}</span>
            </ChoiceCard>
          ))}
        </div>
        <FieldError message={errors.shade} />
      </div>

      <div style={{ marginBottom: '24px' }}>
        <div className="group-label" id="roof-label">
          Roof age
        </div>
        <div className="choice-grid choice-grid--roof" role="radiogroup" aria-labelledby="roof-label">
          {ROOFS.map((opt) => (
            <ChoiceCard
              key={opt}
              minHeight={52}
              selected={values.roofAge === opt}
              onClick={() => setValue('roofAge', opt)}
            >
              {opt}
            </ChoiceCard>
          ))}
        </div>
        <FieldError message={errors.roofAge} />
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
