# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, timelines, correlation, case disposition, and evidence packages for investigators who work badge access, POS/transaction, camera, and note data together.

## Status

**v0.5 — full core workflow**

- Shell + dark SOC design system
- In-memory case store + demo seed
- **Cases** — search, status/severity filters, add, open, clear with outcome + result notes, reopen
- **Intake** — badge, POS, camera, notes → active case
- **Timeline** — chronological narrative, gaps, span
- **Correlation** — time / identity / location leads
- **Export** — JSON + Markdown packages (metadata, events, correlation links)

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
| Cases | **Live** — search, filter, add, clear/outcome, reopen |
| Intake | **Live** |
| Timeline | **Live** |
| Correlation | **Live** |
| Evidence export | **Live** — JSON + Markdown |

## Case disposition

When clearing a case you record:

- **Outcome** — substantiated · unfounded · inconclusive · referred · other
- **Disposition** — cleared or closed
- **Result notes** — free-text findings / referral summary

Cases can be reopened (outcome fields reset).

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
