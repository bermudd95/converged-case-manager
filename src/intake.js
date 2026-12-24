/**
 * CaseFrame — Intake module UI
 */

import {
  EVENT_TYPES,
  EVENT_LABELS,
  listCases,
  getActiveCase,
  setActiveCase,
  createCase,
  addEvent,
  getEventsForActiveCase,
  seedDemoIfEmpty,
} from './data.js'

function fmtTime(iso) {
  try {
    const d = new Date(iso)
    return d.toLocaleString(undefined, {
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

function eventSummary(evt) {
  const p = evt.payload || {}
  switch (evt.type) {
    case EVENT_TYPES.BADGE:
      return `${p.badgeId || '—'} · ${p.location || '—'} · ${p.direction || '—'} · ${p.result || '—'}`
    case EVENT_TYPES.POS:
      return `${p.terminalId || '—'} · $${Number(p.amount || 0).toFixed(2)} · ${p.method || '—'} · assoc ${p.associateId || '—'}`
    case EVENT_TYPES.CAMERA:
      return `${p.cameraId || '—'} · ${p.zone || '—'} · ${p.flag || '—'} · conf ${p.confidence || '—'}`
    case EVENT_TYPES.NOTE:
      return `${p.author || 'Investigator'}: ${(p.text || '').slice(0, 120)}${(p.text || '').length > 120 ? '…' : ''}`
    default:
      return JSON.stringify(p)
  }
}

function typeBadgeClass(type) {
  const base = 'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wide border'
  switch (type) {
    case EVENT_TYPES.BADGE:
      return `${base} border-border-strong text-steel`
    case EVENT_TYPES.POS:
      return `${base} border-brick/40 text-brick`
    case EVENT_TYPES.CAMERA:
      return `${base} border-border-strong text-mist`
    case EVENT_TYPES.NOTE:
      return `${base} border-border text-mist`
    default:
      return `${base} border-border text-mist`
  }
}

function renderCaseSelector() {
  const cases = listCases()
  const active = getActiveCase()
  const options = cases
    .map(
      (c) =>
        `<option value="${c.id}" ${c.id === active?.id ? 'selected' : ''}>${escapeHtml(c.title)} (${c.events.length} events)</option>`
    )
    .join('')

  return `
    <div class="flex flex-col sm:flex-row sm:items-end gap-3 mb-6">
      <div class="flex-1">
        <label class="block text-[10px] font-mono uppercase tracking-widest text-mist mb-1">Active case</label>
        <select id="case-select" class="w-full bg-panel border border-border rounded px-3 py-2 text-sm text-steel focus:outline-none focus:border-border-strong">
          ${options || '<option value="">No cases yet</option>'}
        </select>
      </div>
      <button type="button" id="btn-new-case" class="px-3 py-2 rounded border border-border-strong bg-panel text-sm text-steel hover:border-brick/50 hover:text-steel transition-colors">
        New case
      </button>
    </div>
  `
}

function renderEventList() {
  const events = getEventsForActiveCase()
  if (events.length === 0) {
    return `
      <div class="rounded-lg border border-dashed border-border bg-panel/40 p-6 text-center text-sm text-mist">
        No events yet. Add badge, POS, camera, or note events below.
      </div>
    `
  }

  const rows = events
    .map(
      (evt) => `
      <li class="flex flex-col sm:flex-row sm:items-start gap-2 py-3 border-b border-border last:border-0">
        <div class="sm:w-36 shrink-0">
          <div class="text-xs font-mono text-mist">${fmtTime(evt.timestamp)}</div>
          <div class="mt-1 ${typeBadgeClass(evt.type)}">${EVENT_LABELS[evt.type] || evt.type}</div>
        </div>
        <div class="flex-1 text-sm text-steel leading-relaxed">${escapeHtml(eventSummary(evt))}</div>
      </li>
    `
    )
    .join('')

  return `
    <div class="rounded-lg border border-border bg-panel p-4">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-xs font-semibold text-mist uppercase tracking-widest">Ingested events</h3>
        <span class="text-[10px] font-mono text-mist/60">${events.length} total</span>
      </div>
      <ul class="divide-y divide-border">${rows}</ul>
    </div>
  `
}

function renderForms() {
  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
      <form id="form-badge" class="rounded-lg border border-border bg-panel p-4 space-y-3">
        <h3 class="text-xs font-semibold text-steel uppercase tracking-widest">Badge access</h3>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[10px] text-mist mb-1">Badge ID</label>
            <input name="badgeId" required class="input" placeholder="B-10482" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Location</label>
            <input name="location" required class="input" placeholder="Stockroom B" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Direction</label>
            <select name="direction" class="input">
              <option value="in">in</option>
              <option value="out">out</option>
            </select>
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Result</label>
            <select name="result" class="input">
              <option value="granted">granted</option>
              <option value="denied">denied</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-[10px] text-mist mb-1">Timestamp (optional)</label>
          <input name="timestamp" type="datetime-local" class="input" />
        </div>
        <button type="submit" class="btn-primary">Add badge event</button>
      </form>

      <form id="form-pos" class="rounded-lg border border-border bg-panel p-4 space-y-3">
        <h3 class="text-xs font-semibold text-steel uppercase tracking-widest">POS / Transaction</h3>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[10px] text-mist mb-1">Terminal ID</label>
            <input name="terminalId" required class="input" placeholder="POS-07" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Amount</label>
            <input name="amount" type="number" step="0.01" required class="input" placeholder="189.50" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Items</label>
            <input name="items" type="number" class="input" placeholder="4" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Method</label>
            <select name="method" class="input">
              <option value="sale">sale</option>
              <option value="return">return</option>
              <option value="void">void</option>
              <option value="discount">discount</option>
            </select>
          </div>
          <div class="col-span-2">
            <label class="block text-[10px] text-mist mb-1">Associate ID</label>
            <input name="associateId" class="input" placeholder="A-2291" />
          </div>
        </div>
        <div>
          <label class="block text-[10px] text-mist mb-1">Timestamp (optional)</label>
          <input name="timestamp" type="datetime-local" class="input" />
        </div>
        <button type="submit" class="btn-primary">Add POS event</button>
      </form>

      <form id="form-camera" class="rounded-lg border border-border bg-panel p-4 space-y-3">
        <h3 class="text-xs font-semibold text-steel uppercase tracking-widest">Camera flag</h3>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[10px] text-mist mb-1">Camera ID</label>
            <input name="cameraId" required class="input" placeholder="CAM-12" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Zone</label>
            <input name="zone" required class="input" placeholder="Stockroom B exit" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Flag</label>
            <input name="flag" required class="input" placeholder="unusual dwell" />
          </div>
          <div>
            <label class="block text-[10px] text-mist mb-1">Confidence</label>
            <select name="confidence" class="input">
              <option value="low">low</option>
              <option value="medium" selected>medium</option>
              <option value="high">high</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-[10px] text-mist mb-1">Timestamp (optional)</label>
          <input name="timestamp" type="datetime-local" class="input" />
        </div>
        <button type="submit" class="btn-primary">Add camera flag</button>
      </form>

      <form id="form-note" class="rounded-lg border border-border bg-panel p-4 space-y-3">
        <h3 class="text-xs font-semibold text-steel uppercase tracking-widest">Investigator note</h3>
        <div>
          <label class="block text-[10px] text-mist mb-1">Author</label>
          <input name="author" class="input" placeholder="Investigator" value="Investigator" />
        </div>
        <div>
          <label class="block text-[10px] text-mist mb-1">Note</label>
          <textarea name="text" required rows="3" class="input resize-y" placeholder="Observation, hypothesis, or next step…"></textarea>
        </div>
        <div>
          <label class="block text-[10px] text-mist mb-1">Timestamp (optional)</label>
          <input name="timestamp" type="datetime-local" class="input" />
        </div>
        <button type="submit" class="btn-primary">Add note</button>
      </form>
    </div>
  `
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function localInputToIso(value) {
  if (!value) return undefined
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return undefined
  return d.toISOString()
}

function bindForms(root, onChange) {
  root.querySelector('#case-select')?.addEventListener('change', (e) => {
    setActiveCase(e.target.value)
    onChange()
  })

  root.querySelector('#btn-new-case')?.addEventListener('click', () => {
    const title = window.prompt('Case title', `Case ${listCases().length + 1}`)
    if (title === null) return
    createCase({ title: title.trim() || 'Untitled case' })
    onChange()
  })

  root.querySelector('#form-badge')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    addEvent({
      type: EVENT_TYPES.BADGE,
      timestamp: localInputToIso(fd.get('timestamp')),
      payload: {
        badgeId: fd.get('badgeId'),
        location: fd.get('location'),
        direction: fd.get('direction'),
        result: fd.get('result'),
      },
    })
    e.target.reset()
    onChange()
  })

  root.querySelector('#form-pos')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    addEvent({
      type: EVENT_TYPES.POS,
      timestamp: localInputToIso(fd.get('timestamp')),
      payload: {
        terminalId: fd.get('terminalId'),
        amount: parseFloat(fd.get('amount')) || 0,
        items: parseInt(fd.get('items'), 10) || null,
        method: fd.get('method'),
        associateId: fd.get('associateId') || null,
      },
    })
    e.target.reset()
    onChange()
  })

  root.querySelector('#form-camera')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    addEvent({
      type: EVENT_TYPES.CAMERA,
      timestamp: localInputToIso(fd.get('timestamp')),
      payload: {
        cameraId: fd.get('cameraId'),
        zone: fd.get('zone'),
        flag: fd.get('flag'),
        confidence: fd.get('confidence'),
      },
    })
    e.target.reset()
    onChange()
  })

  root.querySelector('#form-note')?.addEventListener('submit', (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    addEvent({
      type: EVENT_TYPES.NOTE,
      timestamp: localInputToIso(fd.get('timestamp')),
      payload: {
        author: fd.get('author') || 'Investigator',
        text: fd.get('text'),
      },
    })
    e.target.reset()
    onChange()
  })
}

/**
 * Render the Intake view into container and bind events.
 * @param {HTMLElement} container
 */
export function mountIntake(container) {
  seedDemoIfEmpty()

  function paint() {
    const active = getActiveCase()
    container.innerHTML = `
      <section class="mb-6">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 class="text-2xl font-semibold text-steel tracking-tight">Intake</h1>
            <p class="mt-1 text-sm text-mist max-w-xl">
              Multi-source incident intake for badge, POS, camera, and investigator notes.
              Events attach to the active case for correlation and timeline work next.
            </p>
          </div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-panel text-xs font-mono text-mist">
            <span class="w-1.5 h-1.5 rounded-full bg-brick"></span>
            ${active ? escapeHtml(active.title) : 'No active case'}
          </span>
        </div>
      </section>

      ${renderCaseSelector()}
      ${renderEventList()}
      ${renderForms()}
    `
    bindForms(container, paint)
  }

  paint()
}
