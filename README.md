# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, case timelines, and evidence workflow for investigators who work badge access, POS/transaction, camera, and note data together.

## Status

**v0.3 — Intake + Timeline**

- Shell + dark SOC design system
- In-memory case store
- Multi-source intake: badge, POS/transaction, camera flags, investigator notes
- Timeline: chronological narrative, source tags, type filters, active case switcher
- Demo case seeded on first load

Next: Correlation · Cases list · Evidence export

## Stack

- [Vite](https://vitejs.dev/)
- Vanilla JavaScript
- [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)

## Design

Premium dark SOC aesthetic:

| Token   | Hex       | Use              |
|---------|-----------|------------------|
| ink     | `#090b0d` | Background       |
| panel   | `#101418` | Surfaces         |
| steel   | `#b8c4ce` | Primary text     |
| mist    | `#8b939e` | Secondary text   |
| brick   | `#c45c4a` | Accent / status  |

## Modules

| Module | Status |
|--------|--------|
| Intake | **Live** — badge, POS, camera, notes → active case |
| Timeline | **Live** — ordered narrative, source tags, filters |
| Correlation | Planned — time / identity / location linking |
| Cases | Placeholder nav |
| Evidence export | Planned |
| Access control | Planned |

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

Portfolio project that encodes multi-source investigation workflow. Synthetic demo data only. Not for production use.
