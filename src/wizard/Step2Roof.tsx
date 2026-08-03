import { ChoiceCard } from '../components/ChoiceCard';
import { FieldError } from '../components/Field';
import { HeavyShadeIcon, NoShadeIcon, PartialShadeIcon } from '../components/Icons';
import { ROOFS, TIMELINES } from './types';
import type { useLeadForm } from './useLeadForm';

const SHADE_OPTIONS = [
  { value: 'No Shade', Icon: NoShadeIcon },
  { value: 'Partial Shade', Icon: PartialShadeIcon },
  { value: 'Heavy Shade', Icon: HeavyShadeIcon },
] as const;

/** All taps — momentum between the qualification gate and the contact ask. */
export function Step2Roof({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, setValue, next, back, headingRef } = form;

  return (
    <section className="screen" aria-label="Step 2 — Your roof">
      <h1 className="screen__title" tabIndex={-1} ref={headingRef}>
        Your roof
      </h1>
      <p className="screen__sub">Three taps and we can size your system.</p>

      <div className="group" data-field="shade">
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

      <div className="group" data-field="roofAge">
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

      <div className="group" data-field="timeline">
        <div className="group-label" id="timeline-label">
          When are you looking to move forward?
        </div>
        <div className="choice-grid choice-grid--roof" role="radiogroup" aria-labelledby="timeline-label">
          {TIMELINES.map((opt) => (
            <ChoiceCard
              key={opt}
              minHeight={52}
              selected={values.timeline === opt}
              onClick={() => setValue('timeline', opt)}
            >
              {opt}
            </ChoiceCard>
          ))}
        </div>
        <FieldError message={errors.timeline} />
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
