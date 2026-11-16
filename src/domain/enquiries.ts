import { SEASONS, PACKAGES, getPackage } from './packages'
import { addDays, eachDay, formatMedium, isValidISO } from './dates'
import { getSlot } from './availability'
import { estimatePrice } from './pricing'
import { EMAIL_RE } from './validation'
import { ENQUIRY_STATUSES } from './types'
import type { AvailabilityConfig, BookingEnquiry, EnquiryStatus } from './types'

export const REFERENCE_PREFIX = 'BL-2027-'

export function nextReference(enquiries: BookingEnquiry[]): string {
  const max = enquiries.reduce((m, e) => {
    const n = Number(e.reference.split('-').pop())
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return REFERENCE_PREFIX + String(max + 1).padStart(4, '0')
}

export function newId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

/* ---------------------------------------------------------------- export */

export const EXPORT_HEADERS = [
  'Reference', 'Received', 'Status', 'Guest name', 'Email', 'Phone', 'Package', 'Trip type', 'Nights',
  'Arrival', 'Departure', 'Guests', 'Single rooms', 'Indicative total USD incl GST', 'Guest requests', 'Internal notes', 'Last updated', 'Source',
]

export function enquiriesToRows(enquiries: BookingEnquiry[]): (string | number)[][] {
  const rows = enquiries.map((e) => {
    const pkg = getPackage(e.packageId)
    return [
      e.reference, e.createdAt, e.status, e.contact.name, e.contact.email, e.contact.phone,
      pkg?.name ?? e.packageId, pkg?.kind ?? '', pkg?.nights ?? '', e.arrival, pkg ? addDays(e.arrival, pkg.nights) : '',
      e.guests, e.singleRooms, e.indicativeTotal, e.requests,
      e.notes.map((n) => n.text).join(' | '), e.updatedAt, e.source,
    ]
  })
  return [EXPORT_HEADERS, ...rows]
}

export function availabilityToRows(config: AvailabilityConfig, enquiries: BookingEnquiry[]): (string | number)[][] {
  const rows: (string | number)[][] = [['Trip type', 'Arrival date', 'Status', 'Capacity', 'Already reserved (example)', 'Held by offered/confirmed requests', 'Pending requests (guests)', 'Remaining', 'Note']]
  for (const kind of ['fishing', 'aurora'] as const) {
    const s = SEASONS[kind]
    for (const d of eachDay(s.start, s.end)) {
      const slot = getSlot(kind, d, config, enquiries)
      if (slot.state === 'outside') continue
      rows.push([kind, d, slot.state, slot.capacity, slot.alreadyReserved, slot.requestHeld, slot.requestPending, slot.remaining, slot.note ?? ''])
    }
  }
  return rows
}

/* ---------------------------------------------------------------- import */

export type ImportField =
  | 'reference' | 'name' | 'email' | 'phone' | 'package' | 'arrival' | 'guests' | 'status' | 'requests'

export interface ImportFieldDef { key: ImportField; label: string; required: boolean; hints: string[] }

export const IMPORT_FIELDS: ImportFieldDef[] = [
  { key: 'name', label: 'Guest name', required: true, hints: ['guest name', 'name', 'guest', 'customer', 'full name', 'lead'] },
  { key: 'email', label: 'Email', required: true, hints: ['email', 'e-mail', 'mail'] },
  { key: 'package', label: 'Package', required: true, hints: ['package', 'trip', 'product', 'nights'] },
  { key: 'arrival', label: 'Arrival date', required: true, hints: ['arrival', 'arrive', 'start', 'date', 'check in', 'check-in'] },
  { key: 'guests', label: 'Group size', required: true, hints: ['guests', 'group', 'pax', 'people', 'party', 'numbers', 'size'] },
  { key: 'phone', label: 'Phone', required: false, hints: ['phone', 'tel', 'mobile'] },
  { key: 'status', label: 'Status', required: false, hints: ['status', 'stage'] },
  { key: 'requests', label: 'Guest requests / notes', required: false, hints: ['requests', 'notes', 'comments', 'special'] },
  { key: 'reference', label: 'Reference', required: false, hints: ['reference', 'ref', 'booking id', 'id'] },
]

export type Mapping = Partial<Record<ImportField, number>>

export function guessMapping(headers: string[]): Mapping {
  const mapping: Mapping = {}
  const used = new Set<number>()
  const norm = headers.map((h) => h.toLowerCase().trim())
  for (const f of IMPORT_FIELDS) {
    let idx = norm.findIndex((h, i) => !used.has(i) && f.hints.includes(h))
    if (idx < 0) idx = norm.findIndex((h, i) => !used.has(i) && f.hints.some((hint) => hint.length > 3 && h.includes(hint)))
    if (idx >= 0) { mapping[f.key] = idx; used.add(idx) }
  }
  return mapping
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Accepts YYYY-MM-DD, "Jun 14, 2027", "14 June 2027". Rejects ambiguous numeric day/month dates on purpose. */
export function parseLooseDate(raw: string): string | undefined {
  const s = raw.trim()
  if (isValidISO(s)) return s
  const pad = (n: number) => String(n).padStart(2, '0')
  let m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/.exec(s)
  if (m) {
    const mi = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase())
    const iso = `${m[3]}-${pad(mi + 1)}-${pad(Number(m[2]))}`
    return mi >= 0 && isValidISO(iso) ? iso : undefined
  }
  m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(s)
  if (m) {
    const mi = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase())
    const iso = `${m[3]}-${pad(mi + 1)}-${pad(Number(m[1]))}`
    return mi >= 0 && isValidISO(iso) ? iso : undefined
  }
  return undefined
}

export function matchPackage(raw: string): string | undefined {
  const s = raw.trim().toLowerCase()
  if (!s) return undefined
  const byName = PACKAGES.find((p) => p.id === s || p.name.toLowerCase() === s)
  if (byName) return byName.id
  const m = /(\d+)\s*-?\s*(?:night|nt|day)/.exec(s) ?? /^(\d+)$/.exec(s)
  if (!m) return undefined
  const nights = Number(m[1])
  const hint = s.includes('aurora') ? 'aurora' : s.includes('fish') ? 'fishing' : undefined
  return PACKAGES.find((p) => p.nights === nights && (!hint || p.kind === hint))?.id
}

export interface ImportRow {
  line: number
  values: Partial<Record<ImportField, string>>
  errors: string[]
  warnings: string[]
  enquiry?: Omit<BookingEnquiry, 'id' | 'reference'> & { reference?: string }
}

export function validateImport(
  rows: string[][], mapping: Mapping, existing: BookingEnquiry[], config: AvailabilityConfig, nowIso: string,
): ImportRow[] {
  const seen = new Set(existing.map((e) => `${e.contact.email.toLowerCase()}|${e.arrival}|${e.packageId}`))
  const seenRefs = new Set(existing.map((e) => e.reference.toLowerCase()))
  const missingRequired = IMPORT_FIELDS.filter((f) => f.required && mapping[f.key] === undefined)

  return rows.map((cells, i) => {
    const get = (k: ImportField) => (mapping[k] === undefined ? '' : (cells[mapping[k]!] ?? '').trim())
    const values: ImportRow['values'] = {}
    for (const f of IMPORT_FIELDS) values[f.key] = get(f.key)
    const errors: string[] = missingRequired.map((f) => `Column for “${f.label}” is not mapped.`)
    const warnings: string[] = []

    if (missingRequired.length === 0) {
      if (!values.name || values.name.length < 2) errors.push('Guest name is missing.')
      if (!EMAIL_RE.test(values.email ?? '')) errors.push('Email is missing or invalid.')
      const packageId = matchPackage(values.package ?? '')
      if (!packageId) errors.push(`Package “${values.package}” was not recognised (use e.g. “7 Night Trophy Fishing”).`)
      const arrival = parseLooseDate(values.arrival ?? '')
      if (!arrival) errors.push(`Arrival “${values.arrival}” is not a clear date (use YYYY-MM-DD or “Jun 14, 2027”).`)
      const guests = Number(values.guests)
      if (!Number.isInteger(guests) || guests < 1 || guests > 12) errors.push('Group size must be a whole number from 1 to 12.')
      const rawStatus = (values.status ?? '').trim().toLowerCase()
      const status = ENQUIRY_STATUSES.find((s) => s.toLowerCase() === rawStatus)
      if (rawStatus && !status) warnings.push(`Status “${values.status}” is unknown — imported as New.`)

      const pkg = packageId ? getPackage(packageId) : undefined
      if (pkg && arrival) {
        const slot = getSlot(pkg.kind, arrival, config, existing, { nights: pkg.nights })
        if (slot.state === 'outside') warnings.push('Arrival is outside the example season window.')
        if (seen.has(`${(values.email ?? '').toLowerCase()}|${arrival}|${pkg.id}`)) errors.push('Looks like a duplicate of an existing request (same email, package and date).')
      }
      const ref = values.reference ?? ''
      if (ref && seenRefs.has(ref.toLowerCase())) errors.push(`Reference ${ref} already exists.`)

      if (errors.length === 0 && pkg && arrival) {
        seen.add(`${(values.email ?? '').toLowerCase()}|${arrival}|${pkg.id}`)
        if (ref) seenRefs.add(ref.toLowerCase())
        const est = estimatePrice(pkg, guests, 0)
        return {
          line: i + 2, values, errors, warnings,
          enquiry: {
            reference: ref || undefined, source: 'csv-import' as const, createdAt: nowIso, updatedAt: nowIso,
            status: (status ?? 'New') as EnquiryStatus, packageId: pkg.id, arrival, guests, singleRooms: 0,
            contact: { name: values.name!, email: values.email!, phone: values.phone ?? '' },
            requests: values.requests ?? '', indicativeTotal: est.total, notes: [],
            activity: [{ at: nowIso, text: 'Imported from CSV.' }],
          },
        }
      }
    }
    return { line: i + 2, values, errors, warnings }
  })
}

export const SAMPLE_IMPORT_CSV = [
  'Guest,E-mail,Phone,Trip,Start date,Group,Notes',
  'Rowan Ashby (example),rowan.ashby@example.com,+1 555 0142,7 Night Trophy Fishing,"Jul 12, 2027",4,Two first-time anglers',
  'Ines Carvalho (example),ines.carvalho@example.com,,6 Night Aurora Viewing,2027-09-13,6,Photographers',
  'Gus Halloran (example),gus.halloran@example.com,+1 555 0177,5 Night Trophy Fishing,2027-06-28,3,',
  'Bad Row (example),not-an-email,,12 Night Moose Hunt,2027-13-45,40,Deliberately broken to show validation',
].join('\r\n')

export function formatForNote(e: BookingEnquiry): string {
  return `${e.reference} · ${e.contact.name} · ${formatMedium(e.arrival)}`
}
