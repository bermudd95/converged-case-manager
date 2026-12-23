# CaseFrame — Converged Investigations Case Manager

Multi-source incident intake, correlation, case timelines, and evidence export for investigators who work badge access, POS/transaction, camera, and log data together.

## Status

**Frame only (v0.1)** — shell, navigation, module placeholders, and design system. Core intake, correlation, timeline, and export modules come next.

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

## Planned modules

1. **Intake** — badge, POS, camera flags, investigator notes
2. **Correlation** — time/identity/location linking
3. **Timeline** — ordered case narrative
4. **Cases** — list + detail
5. **Evidence export** — structured package for Legal / HR / LE
6. **Access control** — RBAC for investigators and reviewers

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

Portfolio project that encodes real multi-source investigation workflow. Not for production use.
