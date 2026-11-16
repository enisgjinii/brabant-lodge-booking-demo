import { GST_RATE } from './packages'
import type { PriceEstimate, TripPackage } from './types'

const round2 = (n: number) => Math.round(n * 100) / 100

export const usd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(n)

/**
 * Indicative estimate from published rates only. It deliberately does NOT include
 * large-group rates, discounts, licences, gratuities or anything the lodge has not published.
 */
export function estimatePrice(pkg: TripPackage, guests: number, singleRooms: number): PriceEstimate {
  const g = Math.max(0, Math.floor(guests))
  const singles = Math.min(Math.max(0, Math.floor(singleRooms)), g)
  const base = pkg.priceUsd * g
  const singleSurcharge = round2((pkg.priceUsd * pkg.singleSurchargePercent / 100) * singles)
  const subtotal = round2(base + singleSurcharge)
  const gst = round2(subtotal * GST_RATE)
  const total = round2(subtotal + gst)

  const depositLabel =
    pkg.deposit.type === 'fixed'
      ? `${usd(pkg.deposit.amountUsd)} USD nonrefundable deposit (as published; the lodge confirms how it applies to your group)`
      : `${pkg.deposit.percent}% nonrefundable deposit, about ${usd(round2(subtotal * pkg.deposit.percent / 100))} on this estimate (the lodge confirms the amount)`

  const qualifications = [
    'Based on double occupancy.',
    singles > 0
      ? `Includes the published ${pkg.singleSurchargePercent}% single-occupancy surcharge for ${singles} ${singles === 1 ? 'guest' : 'guests'}.`
      : `Single occupancy carries a published ${pkg.singleSurchargePercent}% surcharge — not included.`,
    'Large group rates, if any, are not calculated here.',
    'Licences, gratuities and personal purchases are not included.',
  ]

  return { packageId: pkg.id, guests: g, singleRooms: singles, pricePerPerson: pkg.priceUsd, base, singleSurcharge, subtotal, gst, total, depositLabel, qualifications }
}
