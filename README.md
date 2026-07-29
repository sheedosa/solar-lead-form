# Solar Lead Intake Wizard

A four-step solar lead capture form, built from the Claude Design prototype in
`project/Solar Lead Form.dc.html`. React + Vite + TypeScript. Submissions are
appended to a Google Sheet.

Steps: **Contact → Property → Qualification → Consent → success screen.**

**Live demo:** https://sheedosa.github.io/solar-lead-form/

The demo runs in **demo mode** — `VITE_LEAD_ENDPOINT` is unset there, so submitting
goes straight to the success screen without sending anything anywhere. Nothing
visitors type is transmitted or stored.

## Run it

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in `VITE_LEAD_ENDPOINT` (see below), then:

```bash
npm run dev
```

`npm run build` type-checks and produces a static `dist/` you can host anywhere.

## Google Sheet setup

Submissions go to a Google Apps Script web app bound to your sheet. No server and
no credentials in the client.

1. Create a new Google Sheet — this is where leads land.
2. In that sheet: **Extensions ▸ Apps Script**.
3. Replace the contents of `Code.gs` with [`google-apps-script/Code.gs`](google-apps-script/Code.gs) and save.
4. **Deploy ▸ New deployment ▸ Web app**, with:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
5. Authorize when prompted, then copy the deployment's `/exec` URL.
6. Paste it into `.env` as `VITE_LEAD_ENDPOINT`.

The script creates a `Leads` tab with a frozen header row on first submission.
Columns, in order: `submittedAt, name, email, phone, street, city, state, zip,
homeowner, utility, bill, shade, roofAge, consent`.

To change the sheet or columns later, edit `SHEET_NAME` / `COLUMNS` in `Code.gs`
and `buildPayload` in [`src/wizard/submitLead.ts`](src/wizard/submitLead.ts), then
**re-deploy** the Apps Script (editing alone does not update a live deployment).

With `VITE_LEAD_ENDPOINT` set, a failed POST keeps the form on step 4 and shows an
inline error — entered data is never lost. With it unset, the app is in demo mode
and submitting just advances to the success screen.

## Deploying

`vite.config.ts` sets `base` to `/solar-lead-form/` for GitHub Pages. Hosting at a
domain root instead:

```bash
BASE_PATH=/ npm run build
```

To republish the Pages demo after a change:

```bash
npm run deploy
```

## Layout

```
src/
  App.tsx                  header, main shell, step switch
  wizard/
    types.ts               LeadValues, Errors, the option lists
    useLeadForm.ts         state, validation, phone/ZIP formatters
    submitLead.ts          POST to the Apps Script endpoint
    ProgressHeader.tsx     "STEP n OF 4" + progress bar
    Step1Contact.tsx … Step4Consent.tsx, SuccessScreen.tsx
  components/              Field, Select, ChoiceCard, Icons
  styles.css               all styling, ported from the prototype
google-apps-script/Code.gs the sheet-side receiver
project/                   the original Claude Design bundle (reference only)
```

`project/support.js` is the design tool's runtime harness. It is reference
material — nothing in `src/` depends on it.

## Configuration

`App` takes two props, both with the prototype's defaults:

| Prop               | Default              | Effect                                                     |
| ------------------ | -------------------- | ---------------------------------------------------------- |
| `companyName`      | `CenterPoint Energy` | Logo alt text and the company named in the TCPA consent copy |
| `requireOwnership` | `false`              | When `true`, answering "No" to home ownership blocks step 2  |

The header logo is `public/logo.jpg`.

## Before going live

The logo, the default `companyName`, and the TCPA consent text all name
**CenterPoint Energy** — a real utility and trademark holder. The consent copy has
the visitor agreeing to autodialed marketing calls *from CenterPoint Energy and its
partners*. If this form is not operated by or on behalf of CenterPoint, replace
`public/logo.jpg` and pass a different `companyName`, and have counsel review the
consent language. TCPA consent wording carries real liability — it is worth a
lawyer's eyes regardless of whose name is on it.
