import { SEASONS, PACKAGES, getPackage } from './packages'
import { addDays } from './dates'
import type { AvailabilityConfig, BookingEnquiry, DateOverride, DaySlot, DateState, EnquiryStatus, TripKind } from './types'

export const HOLDING_STATUSES: EnquiryStatus[] = ['Offered', 'Confirmed']
export const PENDING_STATUSES: EnquiryStatus[] = ['New', 'Reviewing']

/** Placeholder defaults — the real fishing capacity is not known and must come from the lodge. */
export const DEFAULT_CAPACITY: Record<TripKind, number> = { fishing: 12, aurora: 12 }

export const slotKey = (kind: TripKind, date: string) => `${kind}|${date}`

/** Is an arrival date inside the (example) operating window, with departure also inside it? */
export function isInSeason(kind: TripKind, arrival: string, nights = 0): boolean {
  const s = SEASONS[kind]
  return arrival >= s.start && addDays(arrival, nights) <= s.end
}

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 1000
}

/** Deterministic example "already reserved" spaces so the calendar shows realistic variety. */
export function exampleReserved(kind: TripKind, date: string, capacity: number): number {
  const h = hash(kind + date) / 10 // 0–99.9
  if (h < 42) return Math.min(capacity, Math.floor(h / 21))
  if (h < 72) return Math.round(capacity * 0.4)
  if (h < 91) return Math.round(capacity * 0.75)
  return capacity
}

export function enquiryKind(e: BookingEnquiry): TripKind | undefined {
  return getPackage(e.packageId)?.kind
}

function heldGuests(enquiries: BookingEnquiry[], kind: TripKind, date: string, statuses: EnquiryStatus[], ignoreId?: string) {
  return enquiries
    .filter((e) => e.id !== ignoreId && e.arrival === date && statuses.includes(e.status) && enquiryKind(e) === kind)
    .reduce((n, e) => n + e.guests, 0)
}

export function getSlot(
  kind: TripKind,
  date: string,
  config: AvailabilityConfig,
  enquiries: BookingEnquiry[],
  opts: { nights?: number; ignoreId?: string } = {},
): DaySlot {
  const o: DateOverride = config.overrides[slotKey(kind, date)] ?? {}
  const capacity = Math.max(0, o.capacity ?? config.defaults[kind])
  const requestHeld = heldGuests(enquiries, kind, date, HOLDING_STATUSES, opts.ignoreId)
  const requestPending = heldGuests(enquiries, kind, date, PENDING_STATUSES, opts.ignoreId)
  const alreadyReserved = Math.min(Math.max(0, o.alreadyReserved ?? exampleReserved(kind, date, capacity)), Math.max(0, capacity - requestHeld))
  const remaining = Math.max(0, capacity - alreadyReserved - requestHeld)

  let state: DateState
  if (!isInSeason(kind, date, opts.nights ?? 0)) state = 'outside'
  else if (o.blocked) state = 'unavailable'
  else if (remaining === 0) state = 'full'
  else if (remaining <= Math.max(3, Math.ceil(capacity / 3))) state = 'limited'
  else state = 'open'

  return { kind, date, state, capacity, alreadyReserved, requestHeld, requestPending, remaining, note: o.note }
}

export function canRequest(state: DateState): boolean {
  return state === 'open' || state === 'limited'
}

export const STATE_LABEL: Record<DateState, string> = {
  open: 'Example availability',
  limited: 'Limited spaces',
  full: 'Fully booked',
  unavailable: 'Date unavailable',
  outside: 'Outside the trip season',
}

/** Smallest capacity that keeps the date consistent (cannot drop below what is already held). */
export function minCapacity(kind: TripKind, date: string, config: AvailabilityConfig, enquiries: BookingEnquiry[]): number {
  const slot = getSlot(kind, date, config, enquiries)
  return slot.alreadyReserved + slot.requestHeld
}

/** Can this enquiry take (or keep) its spaces if moved to a status that holds them? */
export function canHold(e: BookingEnquiry, config: AvailabilityConfig, enquiries: BookingEnquiry[]): { ok: boolean; remaining: number } {
  const kind = enquiryKind(e)
  if (!kind) return { ok: false, remaining: 0 }
  const slot = getSlot(kind, e.arrival, config, enquiries, { ignoreId: e.id })
  return { ok: slot.state !== 'unavailable' && e.guests <= slot.remaining, remaining: slot.remaining }
}

export function departureFor(packageId: string, arrival: string): string | undefined {
  const p = PACKAGES.find((x) => x.id === packageId)
  return p ? addDays(arrival, p.nights) : undefined
}
