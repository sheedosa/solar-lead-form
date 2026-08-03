# Solar Lead Intake Wizard

A four-step solar lead capture form, built from the Claude Design prototype in
`project/Solar Lead Form.dc.html`. React + Vite + TypeScript. Submissions are
appended to a Google Sheet.

Steps: **Contact → Property → Qualification → Consent → success screen.**

**Live demo:** https://sheedosa.github.io/solar-lead-form/

The demo runs in **demo mode** — submitting goes straight to the success screen
without sending anything anywhere. Nothing visitors type is transmitted or stored.
See [COMPLIANCE.md](COMPLIANCE.md) for the constraints this page operates under.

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

## SEO

All metadata lives in [`index.html`](index.html): title, meta description,
canonical, `robots`, Open Graph, Twitter `summary_large_image`, and a JSON-LD
`@graph` (Organization, WebSite, WebPage, Service). There's also a `<noscript>`
block so crawlers that don't execute JavaScript get real copy instead of an empty
`<div id="root">`.

The share card is `public/og-image.jpg` — 1200×630, the size Facebook, LinkedIn,
and X want for large cards. The raw logo is 826×426, under that, so it's composed
onto a white canvas. After replacing `public/logo.jpg`, regenerate with:

```bash
python3 scripts/make-og-image.py
```

Two constraints worth knowing:

- **Social crawlers don't resolve relative URLs**, so every `og:`/`twitter:` URL
  in `index.html` is absolute and hardcoded. Renaming the repo or moving to a
  custom domain means updating those, `base` in `vite.config.ts`, and the `loc` in
  `public/sitemap.xml`.
- **`robots.txt` is only read from a domain root.** Served from a Pages subpath it
  lands at `/solar-lead-form/robots.txt` and is ignored — indexing is controlled by
  the `<meta name="robots">` tag instead. Submit `sitemap.xml` directly in Google
  Search Console rather than relying on `robots.txt` discovery.

## Layout

```
src/
  App.tsx                  header, hero, step switch, disclaimer footer
  analytics/
    pixel.ts               Meta Pixel — PageView, FormStep, Lead, Disqualified
    attribution.ts         fbclid / utm_* capture for the session
  wizard/
    types.ts               LeadValues, Errors, the option lists
    qualification.ts       ZIP service-area and co-op gate  ← POPULATE THIS
    useLeadForm.ts         state, validation, gating, focus management
    persistence.ts         non-PII progress save/restore
    submitLead.ts          POST to the Apps Script endpoint
    ProgressHeader.tsx     "STEP n OF 3" + progress bar
    Step1Qualify.tsx       bill, ZIP, ownership
    Step2Roof.tsx          shade, roof age, timeline
    Step3Contact.tsx       name, phone, email, consent, submit
    SuccessScreen.tsx, DisqualifiedScreen.tsx
  components/              Field, ChoiceCard, Icons
  styles.css               all styling
google-apps-script/Code.gs the sheet-side receiver
project/                   the original Claude Design bundle (reference only)
```

`project/support.js` is the design tool's runtime harness. It is reference
material — nothing in `src/` depends on it.

## The flow

Three steps, ordered so the cheap taps come first and contact details last, once
the visitor has some investment in finishing:

1. **Qualify** — monthly bill, ZIP, ownership. The hard gates, so an unqualified
   visitor is filtered before being walked through the rest of the form.
2. **Roof** — shade, roof age, timeline. All taps.
3. **Contact** — name, phone, email, consent, submit.

Renters and blocked ZIPs land on a dead-end screen rather than an inline error.

## Configuration

`App` takes one prop:

| Prop          | Default | Effect                                                                                                          |
| ------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `companyName` | `null`  | Legal entity named as the calling party in the TCPA consent. **Required before the form will transmit anything** |

Environment variables — see `.env.example`. All optional; unset features no-op.
With `VITE_META_PIXEL_ID` unset the Pixel code is not merely inert, it is dropped
from the bundle entirely at build time.

The header brand slot is a placeholder logomark (`BrandMarkIcon` in
`src/components/Icons.tsx`) — replace that one element with an approved logo asset.

## Service area — you must populate this

`src/wizard/qualification.ts` ships with **empty** `SERVICE_ZIPS` and
`EXCLUDED_ZIPS`. They were left empty deliberately rather than pre-filled from
general knowledge: a wrong ZIP silently turns away a real Houston homeowner you
paid for a click, and nothing in the funnel reports it.

Until `SERVICE_ZIPS` is populated the gate **fails open** — unrecognised ZIPs still
convert and their sheet row is flagged `REVIEW` in the `needsReview` column. Set
`STRICT_SERVICE_AREA = true` once you trust the list and want misses rejected.

`EXCLUDED_ZIPS` is a hard block with no fail-open, so only put co-op ZIPs there
that you have actually verified.

## Ad attribution

`fbclid` and `utm_*` are read from the landing URL, held in `sessionStorage`, and
written to the sheet with every lead, so you can tell which creative produced it.
Each lead also carries an `eventId` shared with the Pixel `Lead` event — when you
add the Conversions API server-side, send the same id and Meta will dedupe rather
than double-count.

Ad sets can pass their own headline with `?h=Your+hook+here` for message match
between the creative and the landing page.

## Before going live

Read **[COMPLIANCE.md](COMPLIANCE.md)** first. Short version:

- No third-party utility logo, name, or brand colour may appear in the page or the
  share card. Utilities may only be named in plain text, and only alongside the
  affiliation disclaimer that the footer renders.
- The form **refuses to transmit** while `companyName` is unset, whatever
  `VITE_LEAD_ENDPOINT` says — consent that names no calling party authorizes nobody
  to contact the lead. Supply a real legal entity to enable submission.
- One checklist item is still open (the accent colour), and Sunrun compliance
  sign-off has not been obtained. Both are tracked in `COMPLIANCE.md`.

TCPA consent wording carries real liability. Have counsel review it regardless of
whose name is on it.
