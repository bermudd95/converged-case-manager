/**
 * CaseFrame — data model with localStorage persistence
 * Synthetic / demo data only. Not for production use.
 */

export const EVENT_TYPES = {
  BADGE: 'badge',
  POS: 'pos',
  CAMERA: 'camera',
  NOTE: 'note',
}

export const EVENT_LABELS = {
  [EVENT_TYPES.BADGE]: 'Badge Access',
  [EVENT_TYPES.POS]: 'POS / Transaction',
  [EVENT_TYPES.CAMERA]: 'Camera Flag',
  [EVENT_TYPES.NOTE]: 'Investigator Note',
}

export const CASE_STATUS = {
  OPEN: 'open',
  CLOSED: 'closed',
  CLEARED: 'cleared',
}

export const CASE_OUTCOMES = {
  SUBSTANTIATED: 'substantiated',
  UNFOUNDED: 'unfounded',
  INCONCLUSIVE: 'inconclusive',
  REFERRED: 'referred',
  OTHER: 'other',
}

const STORAGE_KEY = 'caseframe_v1'

/** @type {{ cases: Array, activeCaseId: string | null }} */
const store = {
  cases: [],
  activeCaseId: null,
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        cases: store.cases,
        activeCaseId: store.activeCaseId,
        savedAt: new Date().toISOString(),
      })
    )
  } catch {
    // Quota or private mode — keep in-memory only
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const data = JSON.parse(raw)
    if (!data || !Array.isArray(data.cases)) return false
    store.cases = data.cases
    store.activeCaseId = data.activeCaseId || (data.cases[0] && data.cases[0].id) || null
    return store.cases.length > 0
  } catch {
    return false
  }
}

/** Load once on module init */
loadFromStorage()

export function getStore() {
  return store
}

export function listCases() {
  return [...store.cases].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function getCaseById(caseId) {
  return store.cases.find((c) => c.id === caseId) || null
}

export function getActiveCase() {
  if (!store.activeCaseId) return null
  return getCaseById(store.activeCaseId)
}

export function setActiveCase(caseId) {
  store.activeCaseId = caseId
  persist()
  return getActiveCase()
}

export function createCase({ title = 'New Case', severity = 'medium' } = {}) {
  const now = new Date().toISOString()
  const c = {
    id: uid('case'),
    title,
    severity,
    status: CASE_STATUS.OPEN,
    outcome: null,
    outcomeNotes: null,
    closedAt: null,
    events: [],
    createdAt: now,
    updatedAt: now,
  }
  store.cases.unshift(c)
  store.activeCaseId = c.id
  persist()
  return c
}

export function updateCase(caseId, patch) {
  const c = getCaseById(caseId)
  if (!c) return null
  if (patch.title != null) c.title = String(patch.title).trim() || c.title
  if (patch.severity != null) c.severity = patch.severity
  if (patch.status != null) c.status = patch.status
  c.updatedAt = new Date().toISOString()
  persist()
  return c
}

/**
 * Clear / close a case with outcome and notes.
 * @param {string} caseId
 * @param {{ outcome: string, outcomeNotes?: string, status?: string }} input
 */
export function clearCase(caseId, { outcome, outcomeNotes = '', status = CASE_STATUS.CLEARED } = {}) {
  const c = getCaseById(caseId)
  if (!c) return null
  c.status = status === CASE_STATUS.CLOSED ? CASE_STATUS.CLOSED : CASE_STATUS.CLEARED
  c.outcome = outcome || CASE_OUTCOMES.OTHER
  c.outcomeNotes = String(outcomeNotes || '').trim() || null
  c.closedAt = new Date().toISOString()
  c.updatedAt = c.closedAt
  persist()
  return c
}

export function reopenCase(caseId) {
  const c = getCaseById(caseId)
  if (!c) return null
  c.status = CASE_STATUS.OPEN
  c.outcome = null
  c.outcomeNotes = null
  c.closedAt = null
  c.updatedAt = new Date().toISOString()
  persist()
  return c
}

/**
 * Add an event to the active case (creates a case if none exists).
 * @param {{ type: string, timestamp?: string, payload: object }} input
 */
export function addEvent(input) {
  let c = getActiveCase()
  if (!c) {
    c = createCase({ title: 'Case from intake' })
  }

  const event = {
    id: uid('evt'),
    type: input.type,
    timestamp: input.timestamp || new Date().toISOString(),
    payload: { ...input.payload },
    createdAt: new Date().toISOString(),
  }

  c.events.push(event)
  c.updatedAt = new Date().toISOString()
  persist()
  return event
}

export function getEventsForActiveCase() {
  const c = getActiveCase()
  if (!c) return []
  return [...c.events].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
}

export function getEventsForCase(caseId) {
  const c = getCaseById(caseId)
  if (!c) return []
  return [...c.events].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
}

/** Wipe persisted store (demo / reset) */
export function resetStore() {
  store.cases = []
  store.activeCaseId = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

/** Seed one demo case so the UI is not empty on first load */
export function seedDemoIfEmpty() {
  if (store.cases.length > 0) return
  const c = createCase({ title: 'Demo — multi-source intake', severity: 'medium' })
  // createCase already persisted; add events (each persists)
  addEvent({
    type: EVENT_TYPES.BADGE,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    payload: {
      badgeId: 'B-10482',
      location: 'Stockroom B',
      direction: 'in',
      result: 'granted',
    },
  })
  addEvent({
    type: EVENT_TYPES.POS,
    timestamp: new Date(Date.now() - 3300000).toISOString(),
    payload: {
      terminalId: 'POS-07',
      amount: 189.5,
      items: 4,
      method: 'return',
      associateId: 'A-2291',
    },
  })
  addEvent({
    type: EVENT_TYPES.CAMERA,
    timestamp: new Date(Date.now() - 3200000).toISOString(),
    payload: {
      cameraId: 'CAM-12',
      zone: 'Stockroom B exit',
      flag: 'unusual dwell',
      confidence: 'medium',
    },
  })
  addEvent({
    type: EVENT_TYPES.NOTE,
    timestamp: new Date(Date.now() - 3000000).toISOString(),
    payload: {
      author: 'Investigator',
      text: 'Badge grant followed by high-value return at nearby terminal. Review footage and associate history.',
    },
  })
  store.activeCaseId = c.id
  persist()
}
