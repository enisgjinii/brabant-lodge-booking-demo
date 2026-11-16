import { getPackage } from './packages'
import { estimatePrice } from './pricing'
import { DEFAULT_CAPACITY, slotKey } from './availability'
import type { AvailabilityConfig, BookingEnquiry, EnquiryStatus } from './types'

/**
 * Clearly fictional example records for the demonstration. All emails use the reserved
 * example.com domain. No real guest data is used anywhere in this project.
 */
interface SeedRow {
  n: number; name: string; email: string; phone: string; pkg: string; arrival: string; guests: number; singles?: number
  status: EnquiryStatus; created: string; requests: string; note?: string
}

const ROWS: SeedRow[] = [
  { n: 1, name: 'Sam Ellery', email: 'sam.ellery@example.com', phone: '+1 555 0101', pkg: 'fishing-5', arrival: '2027-06-14', guests: 4, status: 'Confirmed', created: '2026-10-18T15:20:00Z', requests: 'Group of four friends. One guest is left-handed and prefers a baitcaster.', note: 'Deposit received per the spreadsheet (example).' },
  { n: 2, name: 'Jordan Whitcombe', email: 'jordan.whitcombe@example.com', phone: '', pkg: 'fishing-7', arrival: '2027-06-21', guests: 2, status: 'Reviewing', created: '2026-10-29T09:05:00Z', requests: 'Anniversary trip. Would a cabin with a view of the water be possible?' },
  { n: 3, name: 'Priya Nandakumar', email: 'priya.n@example.com', phone: '+1 555 0123', pkg: 'fishing-10', arrival: '2027-07-05', guests: 6, singles: 2, status: 'Offered', created: '2026-10-22T18:40:00Z', requests: 'Two of us would prefer rooms to ourselves. Flying in from Calgary the night before.', note: 'Offered Jul 5. Waiting on group to confirm by Dec 1 (example).' },
  { n: 4, name: 'Marcus Lindqvist', email: 'marcus.lindqvist@example.com', phone: '+46 555 0188', pkg: 'fishing-7', arrival: '2027-07-19', guests: 3, status: 'New', created: '2026-11-13T21:12:00Z', requests: 'First time fly fishing for pike. Any guidance on gear?' },
  { n: 5, name: 'Hannah Okafor', email: 'hannah.okafor@example.com', phone: '', pkg: 'fishing-5', arrival: '2027-07-26', guests: 8, status: 'Reviewing', created: '2026-11-02T12:30:00Z', requests: 'Eight colleagues. Do large group rates apply?', note: 'Group of 8 — ask about large group rate before replying (example).' },
  { n: 6, name: 'Tobias Reinhardt', email: 'tobias.r@example.com', phone: '+49 555 0166', pkg: 'fishing-5', arrival: '2027-08-02', guests: 2, status: 'Confirmed', created: '2026-10-19T08:15:00Z', requests: '' },
  { n: 7, name: 'Camille Duval', email: 'camille.duval@example.com', phone: '+1 555 0155', pkg: 'fishing-7', arrival: '2027-08-09', guests: 4, status: 'Declined', created: '2026-10-25T14:00:00Z', requests: 'Hoping for the week of August 9.', note: 'Dates not available. Suggested the week after (example).' },
  { n: 8, name: 'Dale Pruitt', email: 'dale.pruitt@example.com', phone: '+1 555 0190', pkg: 'aurora-3', arrival: '2027-09-06', guests: 8, status: 'Confirmed', created: '2026-10-20T16:45:00Z', requests: 'Photography club. Tripods and long exposures — any advice on the best viewing spot?' },
  { n: 9, name: 'Mei-Lin Zhou', email: 'meilin.zhou@example.com', phone: '', pkg: 'aurora-6', arrival: '2027-09-13', guests: 6, singles: 1, status: 'Offered', created: '2026-11-05T10:20:00Z', requests: 'One guest would like a single room. Vegetarian meals for two.' },
  { n: 10, name: 'Owen Garrity', email: 'owen.garrity@example.com', phone: '+1 555 0134', pkg: 'aurora-3', arrival: '2027-09-20', guests: 10, status: 'New', created: '2026-11-14T19:50:00Z', requests: 'Family reunion. Ages 9 to 78.' },
]

export function buildSeedEnquiries(): BookingEnquiry[] {
  return ROWS.map((r) => {
    const pkg = getPackage(r.pkg)!
    const est = estimatePrice(pkg, r.guests, r.singles ?? 0)
    const activity = [{ at: r.created, text: 'Enquiry received (example record).' }]
    if (r.status !== 'New') activity.push({ at: r.created.replace(/T.*/, 'T23:00:00Z'), text: `Status set to ${r.status}.` })
    return {
      id: `seed_${r.n}`,
      reference: `BL-2027-${String(r.n).padStart(4, '0')}`,
      source: 'example' as const,
      createdAt: r.created,
      updatedAt: activity[activity.length - 1].at,
      status: r.status,
      packageId: r.pkg,
      arrival: r.arrival,
      guests: r.guests,
      singleRooms: r.singles ?? 0,
      contact: { name: r.name, email: r.email, phone: r.phone },
      requests: r.requests,
      indicativeTotal: est.total,
      notes: r.note ? [{ id: `seed_note_${r.n}`, at: r.created.replace(/T.*/, 'T23:30:00Z'), text: r.note }] : [],
      activity,
    }
  })
}

export function buildSeedAvailability(): AvailabilityConfig {
  const overrides: AvailabilityConfig['overrides'] = {}
  // Keep dates with example requests workable, so the demo story always has room.
  for (const r of ROWS) {
    const kind = getPackage(r.pkg)!.kind
    overrides[slotKey(kind, r.arrival)] = { alreadyReserved: 2 }
  }
  // A few deliberately illustrative states.
  for (const d of ['2027-07-12', '2027-07-13', '2027-07-14']) {
    overrides[slotKey('fishing', d)] = { blocked: true, note: 'Example: lodge closed for maintenance.' }
  }
  overrides[slotKey('aurora', '2027-08-30')] = { blocked: true, note: 'Example: private group.' }
  overrides[slotKey('fishing', '2027-08-16')] = { alreadyReserved: 12, capacity: 12 }
  overrides[slotKey('fishing', '2027-06-07')] = { alreadyReserved: 9, capacity: 12 }
  return { defaults: { ...DEFAULT_CAPACITY }, overrides }
}
