import type { Season, TripKind, TripPackage } from './types'

/**
 * Reference data sourced from brabantlodge.com (fishing-trips and aurora-trips pages,
 * read November 2026). Rates are "subject to change without notice" per the lodge
 * and must be confirmed for the 2027 season.
 */
export const SOURCE_NOTE =
  'Rates, terms and inclusions are reference figures from brabantlodge.com and are subject to confirmation for the 2027 season.'

export const GST_RATE = 0.05

export const PACKAGES: TripPackage[] = [
  { id: 'fishing-5', kind: 'fishing', nights: 5, name: '5 Night Trophy Fishing', priceUsd: 6500, singleSurchargePercent: 25, deposit: { type: 'fixed', amountUsd: 2100 }, summary: 'Arrive on day 1, fly out on the morning of day 6.' },
  { id: 'fishing-7', kind: 'fishing', nights: 7, name: '7 Night Trophy Fishing', priceUsd: 9000, singleSurchargePercent: 25, deposit: { type: 'fixed', amountUsd: 2100 }, summary: 'Arrive on day 1, fly out on the morning of day 8.' },
  { id: 'fishing-10', kind: 'fishing', nights: 10, name: '10 Night Trophy Fishing', priceUsd: 12000, singleSurchargePercent: 25, deposit: { type: 'fixed', amountUsd: 2100 }, summary: 'Arrive on day 1, fly out on the morning of day 11.' },
  { id: 'aurora-3', kind: 'aurora', nights: 3, name: '3 Night Aurora Viewing', priceUsd: 4200, singleSurchargePercent: 15, deposit: { type: 'percent', percent: 25 }, summary: 'Arrive on day 1, fly out on the morning of day 4.' },
  { id: 'aurora-6', kind: 'aurora', nights: 6, name: '6 Night Aurora Viewing', priceUsd: 6000, singleSurchargePercent: 15, deposit: { type: 'percent', percent: 25 }, summary: 'Arrive on day 1, fly out on the morning of day 7.' },
]

export const SEASONS: Record<TripKind, Season> = {
  fishing: { kind: 'fishing', label: 'Trophy fishing', months: 'June – August', start: '2027-06-01', end: '2027-08-31' },
  aurora: { kind: 'aurora', label: 'Aurora viewing', months: 'August – September', start: '2027-08-01', end: '2027-09-30' },
}

export const KIND_DETAILS: Record<TripKind, {
  title: string
  tagline: string
  inclusions: string[]
  exclusions: string[]
  terms: string[]
  groupNote: string
}> = {
  fishing: {
    title: 'Trophy fishing',
    tagline: 'Northern pike, Arctic grayling and walleye, fished from comfortable Lund boats, 12 guided hours a day.',
    inclusions: [
      '12 hours of fully guided fishing daily',
      'Professional guide (1 guide per 2 guests)',
      'Boat and all fuel',
      'All meals; drinks inside the main lodge',
      'Cabin accommodation with housekeeping',
      'Float plane flights from Yellowknife',
    ],
    exclusions: ['Gratuities', 'Fishing licences', 'Personal purchases', 'Taxes'],
    terms: [
      'Prices are per person, based on double occupancy.',
      'A $2,100 USD nonrefundable deposit reserves a trip; balance due March 1.',
      'Cancellations within 90 days of the trip are non-refundable.',
      'Single occupancy carries a 25% surcharge.',
    ],
    groupNote: 'Large group rates are available. They are not calculated here — mention your group in your request.',
  },
  aurora: {
    title: 'Aurora viewing',
    tagline: 'Daytime excursions on the Mackenzie River and in the forest, and long late-summer nights under the aurora.',
    inclusions: [
      'All excursions, activities and aurora tours',
      'Professional guides',
      'Fishing equipment, including rods and reels',
      'All meals; drinks inside the main lodge',
      'Cabin accommodation with housekeeping',
      'Float plane flights from Yellowknife',
    ],
    exclusions: ['Gratuities', 'Fishing licences', 'Personal purchases', 'Taxes'],
    terms: [
      'Prices are per person, based on double occupancy.',
      'Aurora trips operate with a minimum of 6 and a maximum of 12 guests.',
      'A 25% nonrefundable deposit reserves a trip; balance due 45 days before.',
      'Cancellations within 90 days of the trip are non-refundable.',
      'Single occupancy carries a 15% surcharge.',
    ],
    groupNote: 'Large group rates are available. They are not calculated here — mention your group in your request.',
  },
}

export const MAX_GUESTS = 12

export function getPackage(id: string): TripPackage | undefined {
  return PACKAGES.find((p) => p.id === id)
}
export function packagesOfKind(kind: TripKind): TripPackage[] {
  return PACKAGES.filter((p) => p.kind === kind)
}
