# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, correlation, case timelines, and evidence export for investigators who work badge access, POS/transaction, camera, and log data together.

## Status

**v0.2 — Intake module live**

- Shell + dark SOC design system
- In-memory case store
- Multi-source intake: badge access, POS/transaction, camera flags, investigator notes
- Active case selector + event list
- Demo case seeded on first load

Next: Correlation · Timeline · Evidence export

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
| Correlation | Planned — time / identity / location linking |
| Timeline | Planned — ordered case narrative |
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

Portfolio project that encodes real multi-source investigation workflow. Synthetic demo data only. Not for production use.
