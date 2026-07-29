import type { Step } from './types';

export function ProgressHeader({ step, stepName }: { step: Step; stepName: string }) {
  return (
    <>
      <div className="progress__row">
        <div className="progress__step">STEP {step} OF 4</div>
        <div className="progress__name">{stepName}</div>
      </div>
      <div
        className="progress__track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={4}
        aria-valuenow={step}
        aria-label={`Step ${step} of 4: ${stepName}`}
      >
        <div className="progress__fill" style={{ width: `${step * 25}%` }} />
      </div>
    </>
  );
}
