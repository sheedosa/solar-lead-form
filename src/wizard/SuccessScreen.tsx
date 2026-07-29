import { CheckIcon } from '../components/Icons';

interface SuccessScreenProps {
  firstName: string;
  utilityLine: string;
  onReset: () => void;
}

export function SuccessScreen({ firstName, utilityLine, onReset }: SuccessScreenProps) {
  const steps = [
    utilityLine,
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
