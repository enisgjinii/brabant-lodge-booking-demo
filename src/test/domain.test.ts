import { describe, expect, it } from 'vitest'
import { PACKAGES, getPackage } from '../domain/packages'
import { estimatePrice } from '../domain/pricing'
import { getSlot, isInSeason, canHold } from '../domain/availability'
import { parseCsv, toCsv } from '../domain/csv'
import { guessMapping, parseLooseDate, matchPackage, validateImport, SAMPLE_IMPORT_CSV, enquiriesToRows } from '../domain/enquiries'
import { validateDraft, type EnquiryDraft } from '../domain/validation'
import { buildSeedAvailability, buildSeedEnquiries } from '../domain/seed'
import { submitEnquiry, setStatus, setOverride, resetDemo, getState } from '../store/store'

const cfg = buildSeedAvailability()
const enq = buildSeedEnquiries()

describe('published package data', () => {
  it('matches brabantlodge.com reference prices', () => {
    const prices = Object.fromEntries(PACKAGES.map((p) => [p.id, p.priceUsd]))
    expect(prices).toEqual({ 'fishing-5': 6500, 'fishing-7': 9000, 'fishing-10': 12000, 'aurora-3': 4200, 'aurora-6': 6000 })
  })
})

describe('estimatePrice', () => {
  it('adds 5% GST to the base price', () => {
    const e = estimatePrice(getPackage('fishing-5')!, 2, 0)
    expect(e.base).toBe(13000)
    expect(e.gst).toBe(650)
    expect(e.total).toBe(13650)
  })
  it('applies the published single surcharge only when requested', () => {
    const e = estimatePrice(getPackage('fishing-7')!, 3, 1)
    expect(e.singleSurcharge).toBe(2250) // 25% of 9,000
    expect(e.subtotal).toBe(27000 + 2250)
    expect(estimatePrice(getPackage('aurora-3')!, 6, 2).singleSurcharge).toBe(1260) // 15% of 4,200 x 2
  })
  it('never lets single rooms exceed guests', () => {
    expect(estimatePrice(getPackage('aurora-6')!, 2, 9).singleRooms).toBe(2)
  })
})

describe('availability', () => {
  it('limits dates to the example season window incl. departure', () => {
    expect(isInSeason('fishing', '2027-05-31', 5)).toBe(false)
    expect(isInSeason('fishing', '2027-08-26', 5)).toBe(true)
    expect(isInSeason('fishing', '2027-08-27', 5)).toBe(false)
    expect(isInSeason('aurora', '2027-09-27', 3)).toBe(true)
  })
  it('reports blocked and outside-season states', () => {
    expect(getSlot('fishing', '2027-07-13', cfg, enq).state).toBe('unavailable')
    expect(getSlot('fishing', '2027-03-01', cfg, enq).state).toBe('outside')
    expect(getSlot('fishing', '2027-08-16', cfg, enq).state).toBe('full')
  })
  it('never reports negative or over-capacity numbers', () => {
    for (const d of ['2027-06-14', '2027-09-06', '2027-09-20']) {
      const s = getSlot(d.startsWith('2027-09') ? 'aurora' : 'fishing', d, cfg, enq)
      expect(s.remaining).toBeGreaterThanOrEqual(0)
      expect(s.alreadyReserved + s.requestHeld + s.remaining).toBeLessThanOrEqual(s.capacity)
    }
  })
  it('confirming a request reduces remaining spaces', () => {
    const before = getSlot('fishing', '2027-06-14', cfg, enq).remaining
    const after = getSlot('fishing', '2027-06-14', cfg, enq.map((e) => (e.id === 'seed_1' ? { ...e, status: 'New' as const } : e))).remaining
    expect(after - before).toBe(4)
  })
  it('refuses to hold more guests than remain', () => {
    const big = { ...enq[4], guests: 12 } // 12 guests on a date with 2 reserved of 12
    expect(canHold(big, cfg, enq).ok).toBe(false)
  })
})

describe('csv', () => {
  it('round-trips quotes, commas and newlines', () => {
    const rows = [['a', 'b,c', 'd "e"'], ['line\nbreak', '', '5']]
    expect(parseCsv(toCsv(rows))).toEqual([['a', 'b,c', 'd "e"'], ['line\nbreak', '', '5']])
  })
  it('neutralises spreadsheet formulas', () => {
    expect(toCsv([['=HYPERLINK("x")']])).toContain("'=HYPERLINK")
  })
  it('keeps phone numbers intact', () => {
    expect(toCsv([['+1 555 0142']])).toContain('+1 555 0142')
    expect(toCsv([['+1 555 0142']])).not.toContain("'+1")
  })
  it('exports one row per enquiry plus header', () => {
    expect(enquiriesToRows(enq)).toHaveLength(enq.length + 1)
  })
  it('detects semicolon delimiters', () => {
    expect(parseCsv('a;b\r\n1;2')).toEqual([['a', 'b'], ['1', '2']])
  })
})

describe('csv import', () => {
  const [header, ...rows] = parseCsv(SAMPLE_IMPORT_CSV)
  it('maps differently named columns', () => {
    const m = guessMapping(header)
    expect(m.name).toBe(0); expect(m.email).toBe(1); expect(m.package).toBe(3); expect(m.arrival).toBe(4); expect(m.guests).toBe(5)
  })
  it('accepts good rows and flags bad rows', () => {
    const result = validateImport(rows, guessMapping(header), enq, cfg, '2026-11-15T00:00:00Z')
    expect(result.filter((r) => r.enquiry)).toHaveLength(3)
    expect(result[3].errors.length).toBeGreaterThan(0)
  })
  it('parses dates strictly', () => {
    expect(parseLooseDate('Jul 12, 2027')).toBe('2027-07-12')
    expect(parseLooseDate('12 July 2027')).toBe('2027-07-12')
    expect(parseLooseDate('07/12/2027')).toBeUndefined()
    expect(parseLooseDate('2027-02-30')).toBeUndefined()
  })
  it('matches packages by name or nights', () => {
    expect(matchPackage('7 Night Trophy Fishing')).toBe('fishing-7')
    expect(matchPackage('6 night aurora')).toBe('aurora-6')
    expect(matchPackage('Moose hunt')).toBeUndefined()
  })
})

const good: EnquiryDraft = {
  packageId: 'fishing-5', arrival: '2027-06-14', guests: 2, singleRooms: 0,
  name: 'Test Guest', email: 'test@example.com', phone: '', requests: '', acknowledged: true,
}

describe('validateDraft', () => {
  it('accepts a valid enquiry', () => expect(validateDraft(good, cfg, enq)).toEqual({}))
  it('rejects bad email, name, guest count and phone', () => {
    const e = validateDraft({ ...good, email: 'nope', name: 'X', guests: 0, phone: 'abc' }, cfg, enq)
    expect(Object.keys(e).sort()).toEqual(['email', 'guests', 'name', 'phone'])
  })
  it('rejects dates outside season, blocked dates and oversized groups', () => {
    expect(validateDraft({ ...good, arrival: '2027-04-01' }, cfg, enq).arrival).toBeTruthy()
    expect(validateDraft({ ...good, arrival: '2027-07-13' }, cfg, enq).arrival).toBeTruthy()
    expect(validateDraft({ ...good, guests: 13 }, cfg, enq).guests).toBeTruthy()
    expect(validateDraft({ ...good, guests: 12 }, cfg, enq).guests).toMatch(/Only/)
  })
  it('requires the acknowledgement', () => expect(validateDraft({ ...good, acknowledged: false }, cfg, enq).acknowledged).toBeTruthy())
})

describe('store flow', () => {
  it('guest submission appears as New, status changes respect capacity, reset restores seed', () => {
    resetDemo()
    const r = submitEnquiry(good)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(getState().enquiries[0].reference).toBe(r.enquiry.reference)
    expect(r.enquiry.status).toBe('New')
    expect(setStatus(r.enquiry.id, 'Confirmed').ok).toBe(true)
    const slot = getSlot('fishing', '2027-06-14', getState().availability, getState().enquiries)
    expect(slot.requestHeld).toBe(6) // seeded 4 + new 2
    expect(setOverride('fishing', '2027-06-14', { capacity: 3 }).ok).toBe(false) // cannot drop below held
    resetDemo()
    expect(getState().enquiries).toHaveLength(10)
  })
})
