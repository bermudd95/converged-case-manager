/**
 * CaseFrame — in-memory data model (Intake MVP)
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

/** @type {{ cases: Array, activeCaseId: string | null }} */
const store = {
  cases: [],
  activeCaseId: null,
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function getStore() {
  return store
}

export function listCases() {
  return [...store.cases].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function getActiveCase() {
  if (!store.activeCaseId) return null
  return store.cases.find((c) => c.id === store.activeCaseId) || null
}

export function setActiveCase(caseId) {
  store.activeCaseId = caseId
  return getActiveCase()
}

export function createCase({ title = 'New Case', severity = 'medium' } = {}) {
  const now = new Date().toISOString()
  const c = {
    id: uid('case'),
    title,
    severity,
    status: 'open',
    events: [],
    createdAt: now,
    updatedAt: now,
  }
  store.cases.unshift(c)
  store.activeCaseId = c.id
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
  return event
}

export function getEventsForActiveCase() {
  const c = getActiveCase()
  if (!c) return []
  return [...c.events].sort((a, b) => a.timestamp.localeCompare(b.timestamp))
}

/** Seed one demo case so the UI is not empty on first load */
export function seedDemoIfEmpty() {
  if (store.cases.length > 0) return
  const c = createCase({ title: 'Demo — multi-source intake', severity: 'medium' })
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
}
