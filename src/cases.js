/**
 * CaseFrame — Cases list module
 * Search, filter, add, open, clear, and jump to evidence export.
 */

import {
  CASE_STATUS,
  CASE_OUTCOMES,
  listCases,
  createCase,
  setActiveCase,
  getActiveCase,
  clearCase,
  reopenCase,
  resetStore,
  seedDemoIfEmpty,
} from './data.js'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
}

function fmtWhen(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function statusClass(status) {
  if (status === CASE_STATUS.OPEN) return 'border-brick/50 text-brick'
  if (status === CASE_STATUS.CLEARED) return 'border-steel/40 text-steel'
  return 'border-border-strong text-mist'
}

/**
 * @param {HTMLElement} root
 * @param {{ onNavigate?: (view: string) => void }} [options]
 */
export function mountCases(root, options = {}) {
  const { onNavigate } = options
  seedDemoIfEmpty()

  let query = ''
  let statusFilter = 'all'
  let severityFilter = 'all'
  let clearTargetId = null

  function filtered() {
    const q = query.trim().toLowerCase()
    return listCases().filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (severityFilter !== 'all' && c.severity !== severityFilter) return false
      if (!q) return true
      const hay = [c.title, c.status, c.severity, c.outcome, c.outcomeNotes, c.id]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }

  function render() {
    const active = getActiveCase()
    const rows = filtered()

    root.innerHTML = `
      <div class="flex flex-col gap-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-semibold text-steel tracking-tight">Cases</h1>
            <p class="mt-1 text-sm text-mist">Search, filter, open, add, clear, and export. Data persists in this browser.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="btn-reset-demo" class="btn-primary text-mist">Reset demo data</button>
            <button type="button" id="btn-add-case" class="btn-primary">New case</button>
          </div>
        </div>

        <div class="rounded-lg border border-border bg-panel p-4 flex flex-col lg:flex-row gap-3 lg:items-end">
          <div class="flex-1">
            <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Search</label>
            <input id="case-search" class="input" placeholder="Title, status, outcome, notes…" value="${escapeHtml(query)}" />
          </div>
          <div>
            <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Status</label>
            <select id="filter-status" class="input">
              <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>All</option>
              <option value="open" ${statusFilter === 'open' ? 'selected' : ''}>Open</option>
              <option value="cleared" ${statusFilter === 'cleared' ? 'selected' : ''}>Cleared</option>
              <option value="closed" ${statusFilter === 'closed' ? 'selected' : ''}>Closed</option>
            </select>
          </div>
          <div>
            <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Severity</label>
            <select id="filter-severity" class="input">
              <option value="all" ${severityFilter === 'all' ? 'selected' : ''}>All</option>
              <option value="low" ${severityFilter === 'low' ? 'selected' : ''}>Low</option>
              <option value="medium" ${severityFilter === 'medium' ? 'selected' : ''}>Medium</option>
              <option value="high" ${severityFilter === 'high' ? 'selected' : ''}>High</option>
            </select>
          </div>
        </div>

        ${
          rows.length === 0
            ? `<div class="rounded-lg border border-dashed border-border bg-panel/40 p-6 text-sm text-mist">No cases match the current filters.</div>`
            : `<div class="overflow-x-auto rounded-lg border border-border">
                <table class="w-full text-sm text-left">
                  <thead class="bg-panel text-[10px] uppercase tracking-widest text-mist border-b border-border">
                    <tr>
                      <th class="px-3 py-2 font-medium">Title</th>
                      <th class="px-3 py-2 font-medium">Status</th>
                      <th class="px-3 py-2 font-medium">Severity</th>
                      <th class="px-3 py-2 font-medium">Events</th>
                      <th class="px-3 py-2 font-medium">Updated</th>
                      <th class="px-3 py-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rows
                      .map((c) => {
                        const isActive = active?.id === c.id
                        return `
                      <tr class="border-b border-border last:border-0 ${isActive ? 'bg-panel-hover/60' : 'bg-panel/40'} hover:bg-panel-hover/40">
                        <td class="px-3 py-3">
                          <div class="text-steel font-medium">${escapeHtml(c.title)}</div>
                          ${
                            c.outcome
                              ? `<div class="text-[11px] text-mist mt-0.5">Outcome: ${escapeHtml(c.outcome)}${
                                  c.outcomeNotes
                                    ? ` — ${escapeHtml(c.outcomeNotes.slice(0, 80))}${c.outcomeNotes.length > 80 ? '…' : ''}`
                                    : ''
                                }</div>`
                              : ''
                          }
                        </td>
                        <td class="px-3 py-3">
                          <span class="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
                        </td>
                        <td class="px-3 py-3 text-mist">${escapeHtml(c.severity)}</td>
                        <td class="px-3 py-3 font-mono text-steel">${c.events.length}</td>
                        <td class="px-3 py-3 text-mist text-xs font-mono">${escapeHtml(fmtWhen(c.updatedAt))}</td>
                        <td class="px-3 py-3">
                          <div class="flex flex-wrap gap-2">
                            <button type="button" data-open="${c.id}" class="text-xs px-2 py-1 rounded border border-border text-steel hover:border-brick/50">Open</button>
                            <button type="button" data-export="${c.id}" class="text-xs px-2 py-1 rounded border border-border text-steel hover:border-brick/50">Export</button>
                            ${
                              c.status === CASE_STATUS.OPEN
                                ? `<button type="button" data-clear="${c.id}" class="text-xs px-2 py-1 rounded border border-border text-mist hover:border-brick/50 hover:text-steel">Clear</button>`
                                : `<button type="button" data-reopen="${c.id}" class="text-xs px-2 py-1 rounded border border-border text-mist hover:border-steel/50">Reopen</button>`
                            }
                          </div>
                        </td>
                      </tr>`
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>`
        }

        ${
          clearTargetId
            ? `
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4">
          <div class="w-full max-w-md rounded-lg border border-border-strong bg-panel p-5 shadow-xl">
            <h2 class="text-lg font-semibold text-steel">Clear case</h2>
            <p class="mt-1 text-sm text-mist">Record an outcome and optional notes. This marks the case cleared (or closed).</p>
            <form id="form-clear" class="mt-4 space-y-3">
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Outcome</label>
                <select name="outcome" class="input" required>
                  <option value="${CASE_OUTCOMES.SUBSTANTIATED}">Substantiated</option>
                  <option value="${CASE_OUTCOMES.UNFOUNDED}">Unfounded</option>
                  <option value="${CASE_OUTCOMES.INCONCLUSIVE}">Inconclusive</option>
                  <option value="${CASE_OUTCOMES.REFERRED}">Referred</option>
                  <option value="${CASE_OUTCOMES.OTHER}">Other</option>
                </select>
              </div>
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Disposition</label>
                <select name="status" class="input">
                  <option value="${CASE_STATUS.CLEARED}">Cleared</option>
                  <option value="${CASE_STATUS.CLOSED}">Closed</option>
                </select>
              </div>
              <div>
                <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Result notes</label>
                <textarea name="outcomeNotes" rows="3" class="input resize-y" placeholder="Summary of findings, referral, or resolution…"></textarea>
              </div>
              <div class="flex justify-end gap-2 pt-2">
                <button type="button" id="btn-clear-cancel" class="btn-primary">Cancel</button>
                <button type="submit" class="btn-primary border-brick/50 text-steel">Save & clear</button>
              </div>
            </form>
          </div>
        </div>`
            : ''
        }
      </div>
    `

    root.querySelector('#case-search')?.addEventListener('input', (e) => {
      query = e.target.value
      render()
      const el = root.querySelector('#case-search')
      if (el) {
        el.focus()
        const len = el.value.length
        el.setSelectionRange(len, len)
      }
    })

    root.querySelector('#filter-status')?.addEventListener('change', (e) => {
      statusFilter = e.target.value
      render()
    })

    root.querySelector('#filter-severity')?.addEventListener('change', (e) => {
      severityFilter = e.target.value
      render()
    })

    root.querySelector('#btn-add-case')?.addEventListener('click', () => {
      const title = window.prompt('Case title', `Case ${listCases().length + 1}`)
      if (title === null) return
      const severity = window.prompt('Severity (low / medium / high)', 'medium') || 'medium'
      createCase({
        title: title.trim() || 'Untitled case',
        severity: ['low', 'medium', 'high'].includes(severity.toLowerCase())
          ? severity.toLowerCase()
          : 'medium',
      })
      render()
    })

    root.querySelector('#btn-reset-demo')?.addEventListener('click', () => {
      if (!window.confirm('Clear all local cases and restore the demo case?')) return
      resetStore()
      seedDemoIfEmpty()
      render()
    })

    root.querySelectorAll('[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveCase(btn.getAttribute('data-open'))
        render()
      })
    })

    root.querySelectorAll('[data-export]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveCase(btn.getAttribute('data-export'))
        if (typeof onNavigate === 'function') onNavigate('export')
        else render()
      })
    })

    root.querySelectorAll('[data-clear]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearTargetId = btn.getAttribute('data-clear')
        render()
      })
    })

    root.querySelectorAll('[data-reopen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        reopenCase(btn.getAttribute('data-reopen'))
        render()
      })
    })

    root.querySelector('#btn-clear-cancel')?.addEventListener('click', () => {
      clearTargetId = null
      render()
    })

    root.querySelector('#form-clear')?.addEventListener('submit', (e) => {
      e.preventDefault()
      const fd = new FormData(e.target)
      clearCase(clearTargetId, {
        outcome: fd.get('outcome'),
        outcomeNotes: fd.get('outcomeNotes'),
        status: fd.get('status'),
      })
      clearTargetId = null
      render()
    })
  }

  render()
}
