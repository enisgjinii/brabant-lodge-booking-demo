import { formatLong } from '../domain/dates'
import { usd } from '../domain/pricing'
import { AnimatedNumber } from '../motion/AnimatedNumber'
import { STATE_LABEL } from '../domain/availability'
import type { DaySlot, PriceEstimate, TripPackage } from '../domain/types'

interface Props {
  pkg?: TripPackage
  arrival: string
  departure?: string
  slot?: DaySlot
  guests: number
  estimate?: PriceEstimate
}

export function SummaryPanel({ pkg, arrival, departure, slot, guests, estimate }: Props) {
  return (
    <aside className="panel summary" aria-labelledby="summary-title">
      <div className="panel-in">
        <div>
          <p className="eyebrow">Your enquiry</p>
          <h3 id="summary-title">Summary</h3>
        </div>

        {!pkg ? (
          <p className="sum-empty">Choose a trip to see what it includes and an indicative price.</p>
        ) : (
          <>
            <div className="sum-trip">
              <b>{pkg.name}</b>
              <span className="muted">{pkg.nights} nights · {pkg.kind === 'fishing' ? 'Trophy fishing' : 'Aurora viewing'}</span>
            </div>
            <dl className="sum-lines" style={{ borderTop: 0, paddingTop: 0 }}>
              <div><dt>Arrive</dt><dd>{arrival ? formatLong(arrival) : 'Not chosen yet'}</dd></div>
              <div><dt>Depart</dt><dd>{departure ? formatLong(departure) : '—'}</dd></div>
              <div><dt>Guests</dt><dd>{Number.isFinite(guests) ? guests : '—'}</dd></div>
              {slot && arrival && <div><dt>This date</dt><dd>{STATE_LABEL[slot.state]}{slot.state === 'open' || slot.state === 'limited' ? ` · ${slot.remaining} left` : ''}</dd></div>}
            </dl>

            {estimate && estimate.guests > 0 && (
              <>
                <dl className="sum-lines" aria-label="Indicative price">
                  <div><dt>{usd(estimate.pricePerPerson)} × {estimate.guests} {estimate.guests === 1 ? 'guest' : 'guests'}</dt><dd>{usd(estimate.base)}</dd></div>
                  {estimate.singleSurcharge > 0 && <div><dt>Single-room surcharge ({pkg.singleSurchargePercent}%) × {estimate.singleRooms}</dt><dd>{usd(estimate.singleSurcharge)}</dd></div>}
                  <div><dt>Subtotal</dt><dd>{usd(estimate.subtotal)}</dd></div>
                  <div><dt>GST (5%)</dt><dd>{usd(estimate.gst)}</dd></div>
                </dl>
                <div className="sum-total"><span>Indicative total, USD</span><b><AnimatedNumber value={estimate.total} format={usd} /></b></div>
                <ul className="sum-notes">
                  {estimate.qualifications.map((q) => <li key={q}>{q}</li>)}
                  <li>Deposit: {estimate.depositLabel}.</li>
                </ul>
              </>
            )}
          </>
        )}

        <div className="notice neutral">
          <strong>Not a confirmed booking.</strong> Nothing is reserved and no payment is taken. Brabant Lodge confirms availability, the final price and the booking.
        </div>
      </div>
    </aside>
  )
}
