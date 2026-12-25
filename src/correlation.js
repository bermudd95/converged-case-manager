/**
 * CaseFrame — Correlation module
 * Surfaces candidate links between events on the active case:
 * time proximity, shared identifiers, and location/zone overlap.
 */

import {
  EVENT_LABELS,
  getActiveCase,
  getEventsForActiveCase,
  listCases,
  setActiveCase,
  seedDemoIfEmpty,
} from './data.js'

const DEFAULT_WINDOW_MINUTES = 15

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
}

function fmtTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  } catch {
    return iso
  }
}

function fmtDelta(ms) {
  const sec = Math.round(Math.abs(ms) / 1000)
  if (sec < 60) return `${sec}s`
  const min = Math.floor(sec / 60)
  const rem = sec % 60
  if (min < 60) return rem ? `${min}m ${rem}s` : `${min}m`
  const hr = Math.floor(min / 60)
  const m = min % 60
  return m ? `${hr}h ${m}m` : `${hr}h`
}

function shortEvent(e) {
  const label = EVENT_LABELS[e.type] || e.type
  const p = e.payload || {}
  let detail = ''
  if (p.badgeId) detail = p.badgeId
  else if (p.terminalId) detail = p.terminalId
  else if (p.cameraId) detail = p.cameraId
  else if (p.author) detail = p.author
  return { label, detail, when: fmtTime(e.timestamp) }
}

function normalizePlace(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2)
}

function placeOverlap(a, b) {
  const ta = new Set(normalizePlace(a))
  const tb = new Set(normalizePlace(b))
  if (!ta.size || !tb.size) return null
  const shared = [...ta].filter((t) => tb.has(t))
  if (!shared.length) return null
  return shared.join(', ')
}

function identityKeys(e) {
  const p = e.payload || {}
  const keys = []
  if (p.badgeId) keys.push({ kind: 'badge', value: String(p.badgeId).trim() })
  if (p.associateId) keys.push({ kind: 'associate', value: String(p.associateId).trim() })
  if (p.terminalId) keys.push({ kind: 'terminal', value: String(p.terminalId).trim() })
  if (p.cameraId) keys.push({ kind: 'camera', value: String(p.cameraId).trim() })
  return keys.filter((k) => k.value)
}

function placeFields(e) {
  const p = e.payload || {}
  return [p.location, p.zone].filter(Boolean)
}

/**
 * @param {Array} events sorted or unsorted
 * @param {number} windowMinutes
 * @returns {Array<{ a, b, reasons: string[], strength: number }>}
 */
export function buildLinks(events, windowMinutes = DEFAULT_WINDOW_MINUTES) {
  const sorted = [...events].sort((x, y) => x.timestamp.localeCompare(y.timestamp))
  const windowMs = windowMinutes * 60 * 1000
  const links = []

  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const a = sorted[i]
      const b = sorted[j]
      const dt = new Date(b.timestamp) - new Date(a.timestamp)
      const reasons = []
      let strength = 0

      if (dt <= windowMs) {
        reasons.push(`Time proximity (${fmtDelta(dt)} apart, ≤${windowMinutes}m window)`)
        strength += 1
        if (dt <= 5 * 60 * 1000) strength += 1
      }

      const keysA = identityKeys(a)
      const keysB = identityKeys(b)
      for (const ka of keysA) {
        for (const kb of keysB) {
          if (ka.kind === kb.kind && ka.value.toLowerCase() === kb.value.toLowerCase()) {
            reasons.push(`Shared ${ka.kind}: ${ka.value}`)
            strength += 2
          }
        }
      }

      for (const pa of placeFields(a)) {
        for (const pb of placeFields(b)) {
          const ov = placeOverlap(pa, pb)
          if (ov) {
            reasons.push(`Location/zone overlap (“${ov}”)`)
            strength += 1
          }
        }
      }

      // Different source types in a tight window are especially useful for investigators
      if (a.type !== b.type && dt <= windowMs) {
        reasons.push(`Cross-source pair (${EVENT_LABELS[a.type]} ↔ ${EVENT_LABELS[b.type]})`)
        strength += 1
      }

      if (reasons.length === 0) continue

      links.push({
        a,
        b,
        deltaMs: dt,
        reasons: [...new Set(reasons)],
        strength,
      })
    }
  }

  links.sort((x, y) => y.strength - x.strength || x.deltaMs - y.deltaMs)
  return links
}

export function mountCorrelation(root) {
  seedDemoIfEmpty()

  let windowMinutes = DEFAULT_WINDOW_MINUTES

  function render() {
    const active = getActiveCase()
    const cases = listCases()
    const events = getEventsForActiveCase()
    const links = active ? buildLinks(events, windowMinutes) : []

    root.innerHTML = `
      <div class="flex flex-col gap-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-semibold text-steel tracking-tight">Correlation</h1>
            <p class="mt-1 text-sm text-mist max-w-xl">
              Candidate links between events on the active case — time proximity, shared identifiers, and location/zone overlap.
              Links are investigative leads, not confirmed causation.
            </p>
          </div>
          <div class="flex flex-col sm:items-end gap-2">
            <label class="text-[10px] uppercase tracking-widest text-mist">Active case</label>
            <select id="corr-case" class="input max-w-xs text-sm">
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
            ? `<div class="rounded-lg border border-border bg-panel p-6 text-sm text-mist">
                No active case. Add events under Intake first.
              </div>`
            : `
        <div class="rounded-lg border border-border bg-panel p-4 flex flex-wrap items-end gap-4">
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Case</div>
            <div class="text-steel font-medium">${escapeHtml(active.title)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Events</div>
            <div class="text-steel font-mono">${events.length}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Links found</div>
            <div class="text-steel font-mono">${links.length}</div>
          </div>
          <div class="sm:ml-auto">
            <label class="block text-[10px] uppercase tracking-widest text-mist mb-1">Time window (minutes)</label>
            <input id="corr-window" type="number" min="1" max="1440" value="${windowMinutes}" class="input w-24 text-sm" />
          </div>
        </div>

        ${
          events.length < 2
            ? `<div class="rounded-lg border border-dashed border-border bg-panel/40 p-6 text-sm text-mist">
                Need at least two events to correlate.
              </div>`
            : links.length === 0
              ? `<div class="rounded-lg border border-border bg-panel p-6 text-sm text-mist">
                  No links under the current rules (≤${windowMinutes}m proximity, shared IDs, or location/zone overlap).
                  Widen the window or add related events in Intake.
                </div>`
              : `<ul class="space-y-3">
                  ${links
                    .map((link) => {
                      const sa = shortEvent(link.a)
                      const sb = shortEvent(link.b)
                      return `
                    <li class="rounded-lg border border-border bg-panel p-4">
                      <div class="flex flex-wrap items-center gap-2 mb-3">
                        <span class="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border border-brick/40 text-brick">
                          strength ${link.strength}
                        </span>
                        <span class="text-xs text-mist font-mono">Δ ${fmtDelta(link.deltaMs)}</span>
                      </div>
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div class="rounded border border-border bg-ink/40 p-3">
                          <div class="text-[10px] uppercase tracking-widest text-mist mb-1">${escapeHtml(sa.label)}</div>
                          <div class="text-steel font-mono text-xs">${escapeHtml(sa.when)}</div>
                          ${sa.detail ? `<div class="text-steel mt-1">${escapeHtml(sa.detail)}</div>` : ''}
                        </div>
                        <div class="rounded border border-border bg-ink/40 p-3">
                          <div class="text-[10px] uppercase tracking-widest text-mist mb-1">${escapeHtml(sb.label)}</div>
                          <div class="text-steel font-mono text-xs">${escapeHtml(sb.when)}</div>
                          ${sb.detail ? `<div class="text-steel mt-1">${escapeHtml(sb.detail)}</div>` : ''}
                        </div>
                      </div>
                      <ul class="mt-3 text-xs text-mist space-y-1">
                        ${link.reasons.map((r) => `<li class="flex gap-2"><span class="text-brick">·</span><span>${escapeHtml(r)}</span></li>`).join('')}
                      </ul>
                    </li>`
                    })
                    .join('')}
                </ul>`
        }
        `
        }
      </div>
    `

    root.querySelector('#corr-case')?.addEventListener('change', (e) => {
      if (e.target.value) setActiveCase(e.target.value)
      render()
    })

    root.querySelector('#corr-window')?.addEventListener('change', (e) => {
      const n = parseInt(e.target.value, 10)
      if (!Number.isNaN(n) && n >= 1) windowMinutes = n
      render()
    })
  }

  render()
}
