/**
 * CaseFrame — Evidence export module
 * Download structured JSON or Markdown packages for the active case.
 */

import {
  EVENT_LABELS,
  getActiveCase,
  getEventsForActiveCase,
  listCases,
  setActiveCase,
  seedDemoIfEmpty,
} from './data.js'
import { buildLinks } from './correlation.js'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
}

function downloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function safeFilePart(s) {
  return String(s || 'case')
    .replace(/[^a-zA-Z0-9-_]+/g, '_')
    .slice(0, 40)
}

function buildPackage(c, events, links) {
  return {
    exportedAt: new Date().toISOString(),
    tool: 'CaseFrame',
    disclaimer: 'Synthetic / portfolio export. Not for production evidentiary use.',
    case: {
      id: c.id,
      title: c.title,
      severity: c.severity,
      status: c.status,
      outcome: c.outcome,
      outcomeNotes: c.outcomeNotes,
      closedAt: c.closedAt,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    },
    events: events.map((e) => ({
      id: e.id,
      type: e.type,
      typeLabel: EVENT_LABELS[e.type] || e.type,
      timestamp: e.timestamp,
      payload: e.payload,
      createdAt: e.createdAt,
    })),
    correlationLinks: links.map((l) => ({
      strength: l.strength,
      deltaMs: l.deltaMs,
      reasons: l.reasons,
      eventA: { id: l.a.id, type: l.a.type, timestamp: l.a.timestamp },
      eventB: { id: l.b.id, type: l.b.type, timestamp: l.b.timestamp },
    })),
  }
}

function toMarkdown(pkg) {
  const c = pkg.case
  const lines = [
    `# Case export: ${c.title}`,
    '',
    `Exported: ${pkg.exportedAt}`,
    `Tool: ${pkg.tool}`,
    `Disclaimer: ${pkg.disclaimer}`,
    '',
    '## Case metadata',
    '',
    `- ID: ${c.id}`,
    `- Status: ${c.status}`,
    `- Severity: ${c.severity}`,
    `- Outcome: ${c.outcome || '—'}`,
    `- Outcome notes: ${c.outcomeNotes || '—'}`,
    `- Closed at: ${c.closedAt || '—'}`,
    `- Created: ${c.createdAt}`,
    `- Updated: ${c.updatedAt}`,
    '',
    '## Events (chronological)',
    '',
  ]

  for (const e of pkg.events) {
    lines.push(`### ${e.typeLabel} — ${e.timestamp}`)
    lines.push('')
    lines.push('```')
    lines.push(JSON.stringify(e.payload, null, 2))
    lines.push('```')
    lines.push('')
  }

  lines.push('## Correlation links (candidate leads)')
  lines.push('')
  if (!pkg.correlationLinks.length) {
    lines.push('_No links under default rules._')
    lines.push('')
  } else {
    for (const l of pkg.correlationLinks) {
      lines.push(`- Strength ${l.strength} · Δ ${l.deltaMs}ms · ${l.eventA.type} (${l.eventA.timestamp}) ↔ ${l.eventB.type} (${l.eventB.timestamp})`)
      for (const r of l.reasons) lines.push(`  - ${r}`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

export function mountExport(root) {
  seedDemoIfEmpty()

  function render() {
    const active = getActiveCase()
    const cases = listCases()
    const events = getEventsForActiveCase()
    const links = active ? buildLinks(events) : []

    root.innerHTML = `
      <div class="flex flex-col gap-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-semibold text-steel tracking-tight">Evidence export</h1>
            <p class="mt-1 text-sm text-mist max-w-xl">
              Download a structured package for the active case: metadata, chronological events, and correlation leads.
              Portfolio/synthetic use only — not a production evidence chain.
            </p>
          </div>
          <div class="flex flex-col sm:items-end gap-2">
            <label class="text-[10px] uppercase tracking-widest text-mist">Active case</label>
            <select id="exp-case" class="input max-w-xs text-sm">
              ${
                cases.length === 0
                  ? '<option value="">No cases</option>'
                  : cases
                      .map(
                        (c) =>
                          `<option value="${c.id}" ${c.id === active?.id ? 'selected' : ''}>
                            ${escapeHtml(c.title)} (${c.events.length})
                          </option>`
                      )
                      .join('')
              }
            </select>
          </div>
        </div>

        ${
          !active
            ? `<div class="rounded-lg border border-border bg-panel p-6 text-sm text-mist">Select or create a case first.</div>`
            : `
        <div class="rounded-lg border border-border bg-panel p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Case</div>
            <div class="text-steel font-medium">${escapeHtml(active.title)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Status</div>
            <div class="text-steel">${escapeHtml(active.status)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Events</div>
            <div class="text-steel font-mono">${events.length}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Corr. links</div>
            <div class="text-steel font-mono">${links.length}</div>
          </div>
        </div>

        <div class="flex flex-wrap gap-3">
          <button type="button" id="btn-json" class="btn-primary">Download JSON</button>
          <button type="button" id="btn-md" class="btn-primary">Download Markdown</button>
        </div>

        <div class="rounded-lg border border-border bg-panel p-4">
          <h2 class="text-xs font-semibold uppercase tracking-widest text-mist mb-2">Package preview</h2>
          <pre class="text-xs font-mono text-steel/90 overflow-x-auto whitespace-pre-wrap max-h-96 overflow-y-auto">${escapeHtml(
            JSON.stringify(buildPackage(active, events, links), null, 2)
          )}</pre>
        </div>
        `
        }
      </div>
    `

    root.querySelector('#exp-case')?.addEventListener('change', (e) => {
      if (e.target.value) setActiveCase(e.target.value)
      render()
    })

    root.querySelector('#btn-json')?.addEventListener('click', () => {
      const c = getActiveCase()
      if (!c) return
      const ev = getEventsForActiveCase()
      const ln = buildLinks(ev)
      const pkg = buildPackage(c, ev, ln)
      const name = `caseframe_${safeFilePart(c.title)}_${c.id.slice(-6)}.json`
      downloadBlob(name, JSON.stringify(pkg, null, 2), 'application/json')
    })

    root.querySelector('#btn-md')?.addEventListener('click', () => {
      const c = getActiveCase()
      if (!c) return
      const ev = getEventsForActiveCase()
      const ln = buildLinks(ev)
      const pkg = buildPackage(c, ev, ln)
      const name = `caseframe_${safeFilePart(c.title)}_${c.id.slice(-6)}.md`
      downloadBlob(name, toMarkdown(pkg), 'text/markdown')
    })
  }

  render()
}
