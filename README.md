# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, timelines, correlation, link analysis, case disposition, and evidence packages for investigators who work badge access, POS/transaction, camera, and note data together.

**Live demo:** [https://converged-case-manager.vercel.app](https://converged-case-manager.vercel.app)

## Status

**v0.7**

- Cases · Intake · Timeline · Correlation · **Links** · Export
- **Link analysis** — entity graph (badge, associate, terminal, camera, place) from event co-occurrence and place-token overlap
- localStorage persistence · Cases → Export · reset demo data

## Screenshots

From the live deploy ([converged-case-manager.vercel.app](https://converged-case-manager.vercel.app)).

### Cases

![Cases list](docs/screenshots/01-cases.PNG)

### Timeline

![Timeline](docs/screenshots/02-timeline.PNG)

### Correlation

![Correlation](docs/screenshots/03-correlation.PNG)

### Intake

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
| Correlation | **Live** — time / identity / place leads |
| Links | **Live** — entity co-occurrence graph |
| Evidence export | **Live** — JSON + Markdown |

## Link analysis

Entities are extracted from event payloads. Edges form when identifiers appear in the same event or when place strings share tokens (e.g. “Stockroom B” and “Stockroom B exit”). Treat as investigative leads, not confirmed relationships.

## Correlation rules

1. Time proximity (default 15-minute window)
2. Shared identifiers (badge, associate, terminal, camera)
3. Location / zone token overlap
4. Cross-source pairs inside the window

## Persistence

Key: `caseframe_v1` in `localStorage`.

## Local development

```bash
npm install
npm run dev
```

## Intent

Portfolio project encoding multi-source investigation workflow. Synthetic demo data only. Not for production evidentiary use.
