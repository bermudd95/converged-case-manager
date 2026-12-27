# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, timelines, correlation, case disposition, and evidence packages for investigators who work badge access, POS/transaction, camera, and note data together.

**Live demo:** [https://converged-case-manager.vercel.app](https://converged-case-manager.vercel.app)

## Status

**v0.6**

- **localStorage persistence** — cases, events, outcomes, and active selection survive refresh
- **Cases → Export** — Export action on each row sets the active case and opens the Export view
- **Reset demo data** — clear browser store and reseed the demo case
- Full workflow: Cases · Intake · Timeline · Correlation · Export

## Screenshots

From the live deploy ([converged-case-manager.vercel.app](https://converged-case-manager.vercel.app)).

### Cases

Search, filter, open, export, and clear with outcome notes.

![Cases list](docs/screenshots/01-cases.PNG)

### Timeline

Chronological narrative with source tags and inter-event gaps.

![Timeline](docs/screenshots/02-timeline.PNG)

### Correlation

Candidate links by time proximity, shared identifiers, and location/zone overlap.

![Correlation](docs/screenshots/03-correlation.PNG)

### Intake

Badge, POS/transaction, camera flag, and investigator note forms.

![Intake](docs/screenshots/04-intake.PNG)

## Stack

- [Vite](https://vitejs.dev/)
- Vanilla JavaScript
- [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)

## Design

| Token | Hex | Use |
|-------|-----|-----|
| ink | `#090b0d` | Background |
| panel | `#101418` | Surfaces |
| steel | `#b8c4ce` | Primary text |
| mist | `#8b939e` | Secondary text |
| brick | `#c45c4a` | Accent / status |

## Modules

| Module | Status |
|--------|--------|
| Cases | **Live** — search, filter, add, clear/outcome, reopen, export |
| Intake | **Live** |
| Timeline | **Live** |
| Correlation | **Live** |
| Evidence export | **Live** — JSON + Markdown |

## Persistence

Key: `caseframe_v1` in `localStorage`.

- Loads on startup
- Saves after create, event add, clear, reopen, active-case change
- First visit (empty store) seeds the demo case
- **Reset demo data** on the Cases view wipes the key and reseeds

## Case disposition

When clearing a case you record:

- **Outcome** — substantiated · unfounded · inconclusive · referred · other
- **Disposition** — cleared or closed
- **Result notes** — free-text findings / referral summary

## Correlation rules

Links are **candidate leads**, not confirmed causation:

1. Time proximity (configurable window, default 15 minutes)
2. Shared identifiers (badge, associate, terminal, camera)
3. Location / zone token overlap
4. Cross-source pairs inside the window

## Local development

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

## Intent

Portfolio project encoding multi-source investigation workflow. Synthetic demo data only. Not for production evidentiary use.
