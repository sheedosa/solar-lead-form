import { useEffect } from 'react';
import { BrandMarkIcon, SunBadgeIcon } from './components/Icons';
import { DISCLAIMED_UTILITIES, STEP_NAMES } from './wizard/types';
import { ProgressHeader } from './wizard/ProgressHeader';
import { Step1Qualify } from './wizard/Step1Qualify';
import { Step2Roof } from './wizard/Step2Roof';
import { Step3Contact } from './wizard/Step3Contact';
import { SuccessScreen } from './wizard/SuccessScreen';
import { DisqualifiedScreen } from './wizard/DisqualifiedScreen';
import { useLeadForm } from './wizard/useLeadForm';
import { captureAttribution } from './analytics/attribution';
import { initPixel, trackStep } from './analytics/pixel';

export interface AppProps {
  /**
   * Legal entity named as the calling party in the TCPA consent copy. Required
   * before the form may accept real submissions — see COMPLIANCE.md. Left unset,
   * the consent text renders a visible placeholder and submitLead refuses to POST.
   */
  companyName?: string | null;
}

const DISCLAIMER = `Not affiliated with or endorsed by ${DISCLAIMED_UTILITIES.join(', ')}.`;

const DEFAULT_HEADLINE = 'Texas homeowners are seeing bills climb';
const DEFAULT_SUBHEAD = 'See what solar costs on your roof — free, and no obligation.';

/**
 * Message match: an ad set can pass its own hook via `?h=`, so the first line the
 * visitor reads echoes the creative they just tapped instead of generic copy.
 * Length-capped because this is attacker-controllable text rendered on the page —
 * React escapes it, but an unbounded string would still wreck the layout.
 */
function headlineFromUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_HEADLINE;
  const h = new URLSearchParams(window.location.search).get('h');
  return h && h.trim() ? h.trim().slice(0, 90) : DEFAULT_HEADLINE;
}

export default function App({ companyName = null }: AppProps) {
  const form = useLeadForm({ companyName });

  useEffect(() => {
    captureAttribution();
    initPixel();
    // Step 1 is the initial state, so it never passes through `go()`. Fired here,
    // after initPixel, so the funnel has a step-1 denominator to measure against.
    trackStep(1, STEP_NAMES[0]);
  }, []);

  const showWizard = !form.submitted && !form.disqualified;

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
        {form.disqualified && (
          <DisqualifiedScreen reason={form.disqualified} onReset={form.reset} />
        )}

        {form.submitted && <SuccessScreen firstName={form.firstName} onReset={form.reset} />}

        {showWizard && (
          <>
            {form.step === 1 && (
              <div className="hero">
                <h2 className="hero__title">{headlineFromUrl()}</h2>
                <p className="hero__sub">{DEFAULT_SUBHEAD}</p>
              </div>
            )}
            <ProgressHeader step={form.step} stepName={form.stepName} />
            {form.step === 1 && <Step1Qualify form={form} />}
            {form.step === 2 && <Step2Roof form={form} />}
            {form.step === 3 && <Step3Contact form={form} />}
          </>
        )}
      </main>

      <footer className="disclaimer">{DISCLAIMER}</footer>
    </div>
  );
}
