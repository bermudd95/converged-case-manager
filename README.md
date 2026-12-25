# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, timelines, and correlation for investigators who work badge access, POS/transaction, camera, and note data together.

## Status

**v0.4 — Intake · Timeline · Correlation**

- Shell + dark SOC design system
- In-memory case store + demo seed
- **Intake** — badge, POS, camera, notes → active case
- **Timeline** — chronological narrative, source tags, filters, inter-event gaps, case span
- **Correlation** — time proximity, shared identifiers, location/zone overlap, adjustable window

Next: Cases list · Evidence export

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
| Intake | **Live** |
| Timeline | **Live** (gaps + span) |
| Correlation | **Live** (time / identity / place) |
| Cases | Placeholder |
| Evidence export | Planned |

## Correlation rules (current)

Links are **candidate leads**, not confirmed causation:

1. **Time proximity** — events within a configurable window (default 15 minutes); tighter pairs score higher
2. **Shared identifiers** — matching badge, associate, terminal, or camera IDs
3. **Location / zone overlap** — shared tokens between badge `location` and camera `zone`
4. **Cross-source pairs** — different event types inside the time window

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

Portfolio project encoding multi-source investigation workflow. Synthetic demo data only. Not for production use.
