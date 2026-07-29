import { Field } from '../components/Field';
import { fmtPhone, type useLeadForm } from './useLeadForm';

export function Step1Contact({ form }: { form: ReturnType<typeof useLeadForm> }) {
  const { values, errors, setValue, next } = form;

  return (
    <section className="screen" aria-label="Step 1 — Contact">
      <h1 className="screen__title">Contact details</h1>
      <p className="screen__sub">Where should we send your savings estimate?</p>

      <Field
        id="lead-name"
        label="Full name"
        name="name"
        type="text"
        autoComplete="name"
        placeholder="Jane Rodriguez"
        value={values.name}
        error={errors.name}
        onChange={(e) => setValue('name', e.target.value)}
      />
      <Field
        id="lead-email"
        label="Email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="jane@example.com"
        value={values.email}
        error={errors.email}
        onChange={(e) => setValue('email', e.target.value)}
      />
      <Field
        id="lead-phone"
        label="Mobile phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="(832) 884-7302"
        value={values.phone}
        error={errors.phone}
        onChange={(e) => setValue('phone', fmtPhone(e.target.value))}
      />

      <div className="actions">
        <button type="button" className="btn-primary" onClick={next}>
          Continue
        </button>
      </div>
    </section>
  );
}
