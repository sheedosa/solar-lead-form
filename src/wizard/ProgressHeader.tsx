import { LAST_STEP, type Step } from './types';

export function ProgressHeader({ step, stepName }: { step: Step; stepName: string }) {
  return (
    <>
      <div className="progress__row">
        <div className="progress__step">
          STEP {step} OF {LAST_STEP}
        </div>
        <div className="progress__name">{stepName}</div>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={LAST_STEP}
        aria-valuenow={step}
        aria-label={`Step ${step} of ${LAST_STEP}: ${stepName}`}
      >
        <div className="progress__fill" style={{ width: `${(step / LAST_STEP) * 100}%` }} />
      </div>
    </>
  );
}
