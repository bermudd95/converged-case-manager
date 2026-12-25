/**
 * CaseFrame — Timeline module
 * Ordered case narrative with source tags, type filters, and case context.
 */

import {
  EVENT_TYPES,
  EVENT_LABELS,
  getActiveCase,
  getEventsForActiveCase,
  listCases,
  setActiveCase,
  seedDemoIfEmpty,
} from './data.js'

const TYPE_STYLE = {
  [EVENT_TYPES.BADGE]: 'border-brick/40 text-brick',
  [EVENT_TYPES.POS]: 'border-steel/40 text-steel',
  [EVENT_TYPES.CAMERA]: 'border-mist/50 text-mist',
  [EVENT_TYPES.NOTE]: 'border-border-strong text-mist',
}

function formatWhen(iso) {
  try {
    const d = new Date(iso)
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  } catch {
    return iso
  }
}

function payloadLines(type, payload) {
  if (!payload || typeof payload !== 'object') return []
  const p = payload
  switch (type) {
    case EVENT_TYPES.BADGE:
      return [
        p.badgeId && `Badge ${p.badgeId}`,
        p.location && `Location: ${p.location}`,
        p.direction && `Direction: ${p.direction}`,
        p.result && `Result: ${p.result}`,
      ].filter(Boolean)
    case EVENT_TYPES.POS:
      return [
        p.terminalId && `Terminal ${p.terminalId}`,
        p.amount != null && p.amount !== '' && `Amount: $${Number(p.amount).toFixed(2)}`,
        p.items != null && p.items !== '' && `Items: ${p.items}`,
        p.method && `Method: ${p.method}`,
        p.associateId && `Associate: ${p.associateId}`,
      ].filter(Boolean)
    case EVENT_TYPES.CAMERA:
      return [
        p.cameraId && `Camera ${p.cameraId}`,
        p.zone && `Zone: ${p.zone}`,
        p.flag && `Flag: ${p.flag}`,
        p.confidence && `Confidence: ${p.confidence}`,
      ].filter(Boolean)
    case EVENT_TYPES.NOTE:
      return [
        p.author && `Author: ${p.author}`,
        p.text && String(p.text),
      ].filter(Boolean)
    default:
      return Object.entries(p).map(([k, v]) => `${k}: ${v}`)
  }
}

export function mountTimeline(root) {
  seedDemoIfEmpty()

  let filterType = 'all'

  function render() {
    const active = getActiveCase()
    const cases = listCases()
    const allEvents = getEventsForActiveCase()
    const events =
      filterType === 'all'
        ? allEvents
        : allEvents.filter((e) => e.type === filterType)

    const filterBtn = (id, label) => {
      const on = filterType === id
      return `<button type="button" data-filter="${id}" class="text-xs px-2 py-1 rounded border ${
        on
          ? 'border-brick/60 text-steel bg-panel-hover'
          : 'border-border text-mist hover:text-steel'
      }">${label}</button>`
    }

    root.innerHTML = `
      <div class="flex flex-col gap-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-semibold text-steel tracking-tight">Timeline</h1>
            <p class="mt-1 text-sm text-mist">Chronological narrative of events on the active case.</p>
          </div>
          <div class="flex flex-col sm:items-end gap-2">
            <label class="text-[10px] uppercase tracking-widest text-mist">Active case</label>
            <select id="tl-case" class="input max-w-xs text-sm">
              ${
                cases.length === 0
                  ? '<option value="">No cases — use Intake first</option>'
                  : cases
                      .map(
                        (c) =>
                          `<option value="${c.id}" ${c.id === active?.id ? 'selected' : ''}>${escapeHtml(c.title)} (${c.events.length})</option>`
                      )
                      .join('')
              }
            </select>
          </div>
        </div>

        ${
          !active
            ? `<div class="rounded-lg border border-border bg-panel p-6 text-sm text-mist">
                No active case. Create one and add events under <strong class="text-steel">Intake</strong>.
              </div>`
            : `
        <div class="rounded-lg border border-border bg-panel p-4 flex flex-wrap gap-4 text-sm">
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Case</div>
            <div class="text-steel font-medium">${escapeHtml(active.title)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Severity</div>
            <div class="text-steel">${escapeHtml(active.severity)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Status</div>
            <div class="text-steel">${escapeHtml(active.status)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Events</div>
            <div class="text-steel font-mono">${allEvents.length}</div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[10px] uppercase tracking-widest text-mist mr-1">Filter</span>
          ${filterBtn('all', 'All')}
          ${filterBtn(EVENT_TYPES.BADGE, 'Badge')}
          ${filterBtn(EVENT_TYPES.POS, 'POS')}
          ${filterBtn(EVENT_TYPES.CAMERA, 'Camera')}
          ${filterBtn(EVENT_TYPES.NOTE, 'Notes')}
        </div>

        ${
          events.length === 0
            ? `<div class="rounded-lg border border-border bg-panel p-6 text-sm text-mist">
                No events${filterType !== 'all' ? ' for this filter' : ''}. Add events in Intake or clear the filter.
              </div>`
            : `<ol class="relative border-l border-border ml-3 space-y-0">
                ${events
                  .map((e, i) => {
                    const tag = EVENT_LABELS[e.type] || e.type
                    const tagCls = TYPE_STYLE[e.type] || 'border-border text-mist'
                    const lines = payloadLines(e.type, e.payload)
                    return `
                  <li class="relative pl-6 pb-8 last:pb-0">
                    <span class="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-brick bg-ink"></span>
                    <div class="rounded-lg border border-border bg-panel/80 p-4 hover:border-border-strong transition-colors">
                      <div class="flex flex-wrap items-center gap-2 mb-2">
                        <span class="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${tagCls}">${escapeHtml(tag)}</span>
                        <time class="text-xs text-mist font-mono" datetime="${escapeHtml(e.timestamp)}">${escapeHtml(formatWhen(e.timestamp))}</time>
                        <span class="text-[10px] text-mist/50 font-mono ml-auto">#${i + 1}</span>
                      </div>
                      <ul class="text-sm text-steel space-y-0.5">
                        ${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('') || '<li class="text-mist">No payload fields</li>'}
                      </ul>
                    </div>
                  </li>`
                  })
                  .join('')}
              </ol>`
        }
        `
        }
      </div>
    `

    const caseSelect = root.querySelector('#tl-case')
    if (caseSelect) {
      caseSelect.addEventListener('change', () => {
        const id = caseSelect.value
        if (id) setActiveCase(id)
        render()
      })
    }

    root.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterType = btn.getAttribute('data-filter')
        render()
      })
    })
  }

  render()
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
}
