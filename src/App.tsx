import { BrandMarkIcon, SunBadgeIcon } from './components/Icons';
import { UTILITIES } from './wizard/types';
import { ProgressHeader } from './wizard/ProgressHeader';
import { Step1Contact } from './wizard/Step1Contact';
import { Step2Property } from './wizard/Step2Property';
import { Step3Qualification } from './wizard/Step3Qualification';
import { Step4Consent } from './wizard/Step4Consent';
import { SuccessScreen } from './wizard/SuccessScreen';
import { useLeadForm } from './wizard/useLeadForm';

export interface AppProps {
  /**
   * Legal entity named as the calling party in the TCPA consent copy. Required
   * before the form may accept real submissions — see COMPLIANCE.md. Left unset,
   * the consent text renders a visible placeholder and submitLead refuses to POST.
   */
  companyName?: string | null;
  /** When true, answering "No" to home ownership hard-blocks step 2. */
  requireOwnership?: boolean;
}

/**
 * Utilities named anywhere in the form require an affiliation disclaimer. Built
 * from the same list the step-2 dropdown uses so the two cannot drift apart.
 */
const DISCLAIMER = `Not affiliated with or endorsed by ${UTILITIES.filter(
  (u) => u !== 'Other',
).join(', ')}.`;

export default function App({ companyName = null, requireOwnership = false }: AppProps) {
  const form = useLeadForm({ companyName, requireOwnership });

  return (
    <div className="page">
      <header className="header">
        <div className="header__inner">
          {/* Brand slot — placeholder logomark. Swap for an approved logo asset. */}
          <div className="brand" aria-label="Free solar quote">
            <BrandMarkIcon />
          </div>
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

      <footer className="disclaimer">{DISCLAIMER}</footer>
    </div>
  );
}
