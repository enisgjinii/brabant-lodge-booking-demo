import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { formatLong, addDays } from '../domain/dates'
import { usd } from '../domain/pricing'
import { getPackage } from '../domain/packages'
import type { BookingEnquiry } from '../domain/types'

export function SuccessView({ enquiry, onAnother }: { enquiry: BookingEnquiry; onAnother: () => void }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => { ref.current?.focus() }, [])
  const pkg = getPackage(enquiry.packageId)!
  return (
    <div className="panel success" role="status">
      <div>
        <p className="eyebrow">Enquiry received</p>
        <h3 ref={ref} tabIndex={-1} style={{ fontSize: 'clamp(28px, 3.4vw, 40px)', margin: '8px 0 12px', outline: 'none' }}>Thank you, {enquiry.contact.name.split(' ')[0]}.</h3>
        <p className="muted" style={{ maxWidth: '58ch' }}>Your request has been recorded. It is not a confirmed booking: Brabant Lodge will check the dates and get in touch about availability and the final price.</p>
      </div>

      <div>
        <p className="muted small">Enquiry reference</p>
        <p className="ref">{enquiry.reference}</p>
      </div>

      <div className="success-grid">
        <dl className="dl" style={{ gridTemplateColumns: '120px 1fr' }}>
          <dt>Trip</dt><dd>{pkg.name}</dd>
          <dt>Arrive</dt><dd>{formatLong(enquiry.arrival)}</dd>
          <dt>Fly out</dt><dd>{formatLong(addDays(enquiry.arrival, pkg.nights))}</dd>
          <dt>Guests</dt><dd>{enquiry.guests}{enquiry.singleRooms ? ` (${enquiry.singleRooms} single)` : ''}</dd>
          <dt>Contact</dt><dd>{enquiry.contact.name}<br />{enquiry.contact.email}</dd>
          <dt>Indicative total</dt><dd>{usd(enquiry.indicativeTotal)} USD incl. GST</dd>
        </dl>
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <div className="notice"><strong>Demonstration only.</strong> This preview has not emailed Brabant Lodge, and no payment was taken. The enquiry is stored in this browser so you can see it on the lodge dashboard.</div>
          <div className="actions">
            <Link className="btn" to={`/admin/requests/${enquiry.id}`}>See it in the lodge dashboard</Link>
            <button type="button" className="btn secondary" onClick={onAnother}>Start another enquiry</button>
          </div>
        </div>
      </div>
    </div>
  )
}
