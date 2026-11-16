import { ModalDialog } from '../components/ModalDialog'
import { formatLong } from '../domain/dates'
import { usd } from '../domain/pricing'
import type { EnquiryDraft } from '../domain/validation'
import type { PriceEstimate, TripPackage } from '../domain/types'

interface Props {
  open: boolean
  onClose: () => void
  draft: EnquiryDraft
  pkg: TripPackage
  estimate: PriceEstimate
  departure: string
  sending: boolean
  error: string | null
  onSubmit: () => void
}

export function ReviewDialog({ open, onClose, draft, pkg, estimate, departure, sending, error, onSubmit }: Props) {
  return (
    <ModalDialog open={open} onClose={onClose} title="Review your enquiry" titleId="review-title"
      footer={<>
        <button type="button" className="btn secondary" onClick={onClose} disabled={sending}>Edit details</button>
        <button type="button" className="btn" onClick={onSubmit} disabled={sending}>
          {sending ? (<><span className="spinner" aria-hidden="true" /> Sending…</>) : 'Submit enquiry (demo)'}
        </button>
      </>}>
      <div style={{ display: 'grid', gap: 20 }}>
        <dl className="dl">
          <dt>Trip</dt><dd>{pkg.name}</dd>
          <dt>Arrive</dt><dd>{formatLong(draft.arrival)}</dd>
          <dt>Fly out</dt><dd>{formatLong(departure)} ({pkg.nights} nights)</dd>
          <dt>Guests</dt><dd>{draft.guests}{draft.singleRooms > 0 ? `, ${draft.singleRooms} wanting a single room` : ''}</dd>
          <dt>Name</dt><dd>{draft.name.trim()}</dd>
          <dt>Email</dt><dd>{draft.email.trim()}</dd>
          <dt>Telephone</dt><dd>{draft.phone.trim() || 'Not provided'}</dd>
          <dt>Requests</dt><dd>{draft.requests.trim() || 'None'}</dd>
          <dt>Indicative total</dt><dd><b>{usd(estimate.total)} USD</b> including 5% GST, before any confirmed adjustments</dd>
        </dl>
        <div className="notice neutral">
          <strong>This is a request, not a booking.</strong> Brabant Lodge will confirm availability and your final price. No payment is taken.
          In this demonstration, nothing is emailed to the lodge — the enquiry is saved in this browser only.
        </div>
        {error && <div className="notice error" role="alert">{error}</div>}
      </div>
    </ModalDialog>
  )
}
