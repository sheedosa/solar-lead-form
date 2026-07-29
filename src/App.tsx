import { SunBadgeIcon } from './components/Icons';
import { ProgressHeader } from './wizard/ProgressHeader';
import { Step1Contact } from './wizard/Step1Contact';
import { Step2Property } from './wizard/Step2Property';
import { Step3Qualification } from './wizard/Step3Qualification';
import { Step4Consent } from './wizard/Step4Consent';
import { SuccessScreen } from './wizard/SuccessScreen';
import { useLeadForm } from './wizard/useLeadForm';

export interface AppProps {
  /** Shown in the logo alt text and interpolated into the TCPA consent copy. */
  companyName?: string;
  /** When true, answering "No" to home ownership hard-blocks step 2. */
  requireOwnership?: boolean;
}

export default function App({
  companyName = 'CenterPoint Energy',
  requireOwnership = false,
}: AppProps) {
  const form = useLeadForm({ companyName, requireOwnership });

  return (
    <div className="page">
      <header className="header">
        <div className="header__inner">
          <img
            className="header__logo"
            src={`${import.meta.env.BASE_URL}logo.jpg`}
            alt={companyName}
          />
          <div className="badge">
            <SunBadgeIcon />
            FREE SOLAR QUOTE
          </div>
        </div>
      </header>

      <main className="main">
        {form.submitted ? (
          <SuccessScreen
            firstName={form.firstName}
            utilityLine={form.utilityLine}
            onReset={form.reset}
          />
        ) : (
          <>
            <ProgressHeader step={form.step} stepName={form.stepName} />
            {form.step === 1 && <Step1Contact form={form} />}
            {form.step === 2 && <Step2Property form={form} />}
            {form.step === 3 && <Step3Qualification form={form} />}
            {form.step === 4 && <Step4Consent form={form} />}
          </>
        )}
      </main>
    </div>
  );
}
