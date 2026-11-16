import { useSyncExternalStore } from 'react'
import { HOLDING_STATUSES, canHold, getSlot, slotKey, minCapacity } from '../domain/availability'
import { estimatePrice } from '../domain/pricing'
import { getPackage } from '../domain/packages'
import { newId, nextReference } from '../domain/enquiries'
import { buildSeedAvailability, buildSeedEnquiries } from '../domain/seed'
import { validateDraft, type DraftErrors, type EnquiryDraft } from '../domain/validation'
import type { AvailabilityConfig, BookingEnquiry, DateOverride, EnquiryStatus, TripKind } from '../domain/types'

/**
 * Demonstration data store.
 *
 * Everything lives in this browser's localStorage. It is NOT a shared or synchronised
 * database: another browser or device sees its own, separate copy. The public surface
 * (submitEnquiry, setStatus, setOverride…) is what a real API would replace later.
 */
export interface DemoState {
  enquiries: BookingEnquiry[]
  availability: AvailabilityConfig
}

const STORAGE_KEY = 'brabant-lodge-booking-demo:v1'

function seed(): DemoState {
  return { enquiries: buildSeedEnquiries(), availability: buildSeedAvailability() }
}

let storageWorks = true

function isDemoState(v: unknown): v is DemoState {
  const s = v as DemoState
  return !!s && Array.isArray(s.enquiries) && !!s.availability && typeof s.availability.defaults?.fishing === 'number' && typeof s.availability.overrides === 'object'
}

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isDemoState(parsed)) return parsed
    }
  } catch {
    storageWorks = false
  }
  return seed()
}

let state: DemoState = load()
let lastSaveFailed = !storageWorks
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    lastSaveFailed = false
  } catch {
    lastSaveFailed = true
  }
}

function commit(next: DemoState) {
  state = next
  persist()
  listeners.forEach((l) => l())
}

if (typeof window !== 'undefined') {
  // Keep two tabs of the same browser consistent (guest tab + admin tab in a live demo).
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = load()
      listeners.forEach((l) => l())
    }
  })
}

export function subscribe(l: () => void): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const getState = () => state
export const isStorageAvailable = () => !lastSaveFailed

export function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, getState, getState)
}

const nowIso = () => new Date().toISOString()

/* ---------------------------------------------------------------- actions */

export type SubmitResult = { ok: true; enquiry: BookingEnquiry } | { ok: false; errors: DraftErrors }

export function submitEnquiry(draft: EnquiryDraft): SubmitResult {
  const errors = validateDraft(draft, state.availability, state.enquiries)
  const pkg = getPackage(draft.packageId)
  if (Object.keys(errors).length > 0 || !pkg) return { ok: false, errors }
  const at = nowIso()
  const est = estimatePrice(pkg, draft.guests, draft.singleRooms)
  const enquiry: BookingEnquiry = {
    id: newId('enq'),
    reference: nextReference(state.enquiries),
    source: 'guest-demo',
    createdAt: at,
    updatedAt: at,
    status: 'New',
    packageId: pkg.id,
    arrival: draft.arrival,
    guests: draft.guests,
    singleRooms: est.singleRooms,
    contact: { name: draft.name.trim(), email: draft.email.trim(), phone: draft.phone.trim() },
    requests: draft.requests.trim(),
    indicativeTotal: est.total,
    notes: [],
    activity: [{ at, text: 'Enquiry received through the guest booking page (demo).' }],
  }
  commit({ ...state, enquiries: [enquiry, ...state.enquiries] })
  return { ok: true, enquiry }
}

function updateEnquiry(id: string, fn: (e: BookingEnquiry) => BookingEnquiry) {
  commit({ ...state, enquiries: state.enquiries.map((e) => (e.id === id ? fn(e) : e)) })
}

export type ActionResult = { ok: true } | { ok: false; message: string }

export function setStatus(id: string, status: EnquiryStatus): ActionResult {
  const e = state.enquiries.find((x) => x.id === id)
  if (!e) return { ok: false, message: 'Request not found.' }
  if (e.status === status) return { ok: true }
  if (HOLDING_STATUSES.includes(status) && !HOLDING_STATUSES.includes(e.status)) {
    const check = canHold(e, state.availability, state.enquiries)
    if (!check.ok) {
      return { ok: false, message: `That date has ${check.remaining} ${check.remaining === 1 ? 'space' : 'spaces'} left, or is unavailable. Adjust capacity in Availability first.` }
    }
  }
  const at = nowIso()
  updateEnquiry(id, (x) => ({ ...x, status, updatedAt: at, activity: [...x.activity, { at, text: `Status changed from ${x.status} to ${status}.` }] }))
  return { ok: true }
}

export function addNote(id: string, text: string): ActionResult {
  const trimmed = text.trim()
  if (!trimmed) return { ok: false, message: 'Write a note first.' }
  const at = nowIso()
  updateEnquiry(id, (x) => ({ ...x, updatedAt: at, notes: [...x.notes, { id: newId('note'), at, text: trimmed }], activity: [...x.activity, { at, text: 'Internal note added.' }] }))
  return { ok: true }
}

export function setOverride(kind: TripKind, date: string, patch: Partial<DateOverride>): ActionResult {
  const key = slotKey(kind, date)
  const current = state.availability.overrides[key] ?? {}
  const slot = getSlot(kind, date, state.availability, state.enquiries)
  // Freeze the currently displayed "already reserved" so changing capacity doesn't silently move it.
  const merged: DateOverride = { alreadyReserved: slot.alreadyReserved, ...current, ...patch }
  let message: string | undefined
  const held = slot.requestHeld
  const capacity = merged.capacity ?? slot.capacity
  if (capacity < (merged.alreadyReserved ?? 0) + held) {
    if (patch.capacity !== undefined) {
      merged.capacity = (merged.alreadyReserved ?? 0) + held
      message = `Capacity cannot go below the ${merged.capacity} spaces already held on that date.`
    } else {
      merged.alreadyReserved = Math.max(0, capacity - held)
      message = `Only ${merged.alreadyReserved} spaces can be marked reserved (${held} are held by offered/confirmed requests).`
    }
  }
  commit({ ...state, availability: { ...state.availability, overrides: { ...state.availability.overrides, [key]: merged } } })
  return message ? { ok: false, message } : { ok: true }
}

export function clearOverride(kind: TripKind, date: string) {
  const next = { ...state.availability.overrides }
  delete next[slotKey(kind, date)]
  commit({ ...state, availability: { ...state.availability, overrides: next } })
}

/** Set capacity on many dates at once, never below what they already hold. Returns dates adjusted. */
export function setCapacityForDates(kind: TripKind, dates: string[], capacity: number): number {
  let adjusted = 0
  const overrides = { ...state.availability.overrides }
  for (const date of dates) {
    const key = slotKey(kind, date)
    const slot = getSlot(kind, date, state.availability, state.enquiries)
    const floor = minCapacity(kind, date, state.availability, state.enquiries)
    const cap = Math.max(capacity, floor)
    if (cap !== capacity) adjusted++
    overrides[key] = { alreadyReserved: slot.alreadyReserved, ...overrides[key], capacity: cap }
  }
  commit({ ...state, availability: { ...state.availability, overrides } })
  return adjusted
}

export function setDefaultCapacity(kind: TripKind, capacity: number) {
  commit({ ...state, availability: { ...state.availability, defaults: { ...state.availability.defaults, [kind]: Math.max(1, Math.floor(capacity)) } } })
}

export type NewEnquiry = Omit<BookingEnquiry, 'id' | 'reference'> & { reference?: string }

export function importEnquiries(items: NewEnquiry[]): number {
  const added: BookingEnquiry[] = []
  for (const item of items) {
    const reference = item.reference || nextReference([...state.enquiries, ...added])
    added.push({ ...item, id: newId('enq'), reference })
  }
  commit({ ...state, enquiries: [...added.reverse(), ...state.enquiries] })
  return added.length
}

export function resetDemo() {
  commit(seed())
}
