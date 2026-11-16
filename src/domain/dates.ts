// Calendar dates are handled as ISO strings (YYYY-MM-DD) and computed in UTC,
// so a date never shifts because of the visitor's timezone.
const DAY_MS = 86_400_000

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
export function toISO(date: Date): string {
  return date.toISOString().slice(0, 10)
}
export function addDays(iso: string, days: number): string {
  return toISO(new Date(parseISO(iso).getTime() + days * DAY_MS))
}
export function isValidISO(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toISO(parseISO(value)) === value
}
export function monthStart(iso: string): string {
  return iso.slice(0, 7) + '-01'
}
export function addMonths(monthIso: string, delta: number): string {
  const d = parseISO(monthStart(monthIso))
  return toISO(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + delta, 1)))
}
export function daysInMonth(monthIso: string): number {
  const d = parseISO(monthIso)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
}
/** Cells for a Sunday-first month grid. `null` pads the leading/trailing days. */
export function monthCells(monthIso: string): (string | null)[] {
  const first = parseISO(monthStart(monthIso))
  const lead = first.getUTCDay()
  const cells: (string | null)[] = Array(lead).fill(null)
  for (let i = 0; i < daysInMonth(monthIso); i++) cells.push(addDays(monthStart(monthIso), i))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}
export function eachDay(startIso: string, endIso: string): string[] {
  const out: string[] = []
  for (let d = startIso; d <= endIso; d = addDays(d, 1)) out.push(d)
  return out
}

const longFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
const mediumFmt = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
const shortFmt = new Intl.DateTimeFormat('en-CA', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const monthFmt = new Intl.DateTimeFormat('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthNameFmt = new Intl.DateTimeFormat('en-CA', { month: 'long', timeZone: 'UTC' })

export const formatLong = (iso: string) => longFmt.format(parseISO(iso))
export const formatMedium = (iso: string) => mediumFmt.format(parseISO(iso))
export const formatShort = (iso: string) => shortFmt.format(parseISO(iso))
export const formatMonth = (iso: string) => monthFmt.format(parseISO(iso))
export const formatMonthName = (iso: string) => monthNameFmt.format(parseISO(iso))
export const formatRange = (from: string, to: string) => `${formatShort(from)} – ${formatMedium(to)}`

/** Timestamps (ISO date-time) → "Nov 14, 2026". */
export function formatStamp(stamp: string): string {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(stamp))
}
export function formatStampTime(stamp: string): string {
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(stamp))
}
