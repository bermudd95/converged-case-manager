/**
 * CaseFrame — Link analysis module
 * Builds a simple entity graph from identifiers and places on the active case.
 * Nodes are investigative leads, not confirmed actors.
 */

import {
  EVENT_LABELS,
  getActiveCase,
  getEventsForActiveCase,
  listCases,
  setActiveCase,
  seedDemoIfEmpty,
} from './data.js'

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
}

/**
 * @param {Array} events
 * @returns {{ nodes: Map<string, object>, edges: Array }}
 */
export function buildEntityGraph(events) {
  const nodes = new Map()
  const edges = []

  function touch(id, kind, label, eventId) {
    if (!id) return null
    const key = `${kind}:${String(id).toLowerCase()}`
    if (!nodes.has(key)) {
      nodes.set(key, {
        key,
        kind,
        id: String(id),
        label: label || String(id),
        eventIds: new Set(),
      })
    }
    nodes.get(key).eventIds.add(eventId)
    return key
  }

  function link(a, b, reason) {
    if (!a || !b || a === b) return
    const pair = [a, b].sort()
    edges.push({ a: pair[0], b: pair[1], reason })
  }

  for (const e of events) {
    const p = e.payload || {}
    const keys = []

    if (p.badgeId) keys.push(touch(p.badgeId, 'badge', `Badge ${p.badgeId}`, e.id))
    if (p.associateId) keys.push(touch(p.associateId, 'associate', `Assoc ${p.associateId}`, e.id))
    if (p.terminalId) keys.push(touch(p.terminalId, 'terminal', `POS ${p.terminalId}`, e.id))
    if (p.cameraId) keys.push(touch(p.cameraId, 'camera', `Cam ${p.cameraId}`, e.id))
    if (p.location) keys.push(touch(p.location, 'place', p.location, e.id))
    if (p.zone) keys.push(touch(p.zone, 'place', p.zone, e.id))

    // Co-occurrence within the same event
    for (let i = 0; i < keys.length; i++) {
      for (let j = i + 1; j < keys.length; j++) {
        link(keys[i], keys[j], `Same ${EVENT_LABELS[e.type] || e.type} event`)
      }
    }
  }

  // Shared place tokens (Stockroom B vs Stockroom B exit)
  const placeNodes = [...nodes.values()].filter((n) => n.kind === 'place')
  for (let i = 0; i < placeNodes.length; i++) {
    for (let j = i + 1; j < placeNodes.length; j++) {
      const a = placeNodes[i]
      const b = placeNodes[j]
      const ta = a.id.toLowerCase().split(/\W+/).filter((t) => t.length > 2)
      const tb = b.id.toLowerCase().split(/\W+/).filter((t) => t.length > 2)
      const shared = ta.filter((t) => tb.includes(t))
      if (shared.length) link(a.key, b.key, `Place token overlap (${shared.join(', ')})`)
    }
  }

  // Dedupe edges by pair+reason
  const seen = new Set()
  const uniqueEdges = []
  for (const ed of edges) {
    const k = `${ed.a}|${ed.b}|${ed.reason}`
    if (seen.has(k)) continue
    seen.add(k)
    uniqueEdges.push(ed)
  }

  return { nodes, edges: uniqueEdges }
}

const KIND_STYLE = {
  badge: 'border-brick/40 text-brick',
  associate: 'border-steel/40 text-steel',
  terminal: 'border-steel/50 text-steel',
  camera: 'border-mist/50 text-mist',
  place: 'border-border-strong text-mist',
}

export function mountLinks(root) {
  seedDemoIfEmpty()

  function render() {
    const active = getActiveCase()
    const cases = listCases()
    const events = getEventsForActiveCase()
    const { nodes, edges } = active ? buildEntityGraph(events) : { nodes: new Map(), edges: [] }
    const nodeList = [...nodes.values()].sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))

    root.innerHTML = `
      <div class="flex flex-col gap-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl font-semibold text-steel tracking-tight">Link analysis</h1>
            <p class="mt-1 text-sm text-mist max-w-xl">
              Entities extracted from the active case (badge, associate, terminal, camera, place).
              Links are co-occurrence leads, not confirmed relationships.
            </p>
          </div>
          <div class="flex flex-col sm:items-end gap-2">
            <label class="text-[10px] uppercase tracking-widest text-mist">Active case</label>
            <select id="lnk-case" class="input max-w-xs text-sm">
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
            ? `<div class="rounded-lg border border-border bg-panel p-6 text-sm text-mist">Select a case with events first.</div>`
            : `
        <div class="rounded-lg border border-border bg-panel p-4 flex flex-wrap gap-4 text-sm">
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Case</div>
            <div class="text-steel font-medium">${escapeHtml(active.title)}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Entities</div>
            <div class="text-steel font-mono">${nodeList.length}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase tracking-widest text-mist">Links</div>
            <div class="text-steel font-mono">${edges.length}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="rounded-lg border border-border bg-panel p-4">
            <h2 class="text-xs font-semibold uppercase tracking-widest text-mist mb-3">Entities</h2>
            ${
              nodeList.length === 0
                ? `<p class="text-sm text-mist">No extractable identifiers on this case.</p>`
                : `<ul class="space-y-2">
                    ${nodeList
                      .map((n) => {
                        const cls = KIND_STYLE[n.kind] || 'border-border text-mist'
                        return `
                      <li class="flex flex-wrap items-center gap-2 text-sm">
                        <span class="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${cls}">${escapeHtml(n.kind)}</span>
                        <span class="text-steel">${escapeHtml(n.label)}</span>
                        <span class="text-[10px] font-mono text-mist/60 ml-auto">${n.eventIds.size} evt</span>
                      </li>`
                      })
                      .join('')}
                  </ul>`
            }
          </div>

          <div class="rounded-lg border border-border bg-panel p-4">
            <h2 class="text-xs font-semibold uppercase tracking-widest text-mist mb-3">Links</h2>
            ${
              edges.length === 0
                ? `<p class="text-sm text-mist">No co-occurrence links yet.</p>`
                : `<ul class="space-y-3 text-sm">
                    ${edges
                      .map((ed) => {
                        const na = nodes.get(ed.a)
                        const nb = nodes.get(ed.b)
                        return `
                      <li class="rounded border border-border bg-ink/40 p-3">
                        <div class="text-steel">
                          <span class="font-mono text-xs">${escapeHtml(na?.label || ed.a)}</span>
                          <span class="text-mist mx-1">↔</span>
                          <span class="font-mono text-xs">${escapeHtml(nb?.label || ed.b)}</span>
                        </div>
                        <div class="text-[11px] text-mist mt-1">${escapeHtml(ed.reason)}</div>
                      </li>`
                      })
                      .join('')}
                  </ul>`
            }
          </div>
        </div>
        `
        }
      </div>
    `

    root.querySelector('#lnk-case')?.addEventListener('change', (e) => {
      if (e.target.value) setActiveCase(e.target.value)
      render()
    })
  }

  render()
}
