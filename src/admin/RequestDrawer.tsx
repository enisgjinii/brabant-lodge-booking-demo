import { useEffect, useMemo, useState } from 'react'
import { Observer } from '../motion/gsap'
import { StatusBadge } from '../components/StatusBadge'
import { useDrawer } from './useDrawer'
import { HOLDING_STATUSES, canHold, enquiryKind, getSlot } from '../domain/availability'
import { addDays, formatLong, formatStampTime } from '../domain/dates'
import { getPackage } from '../domain/packages'
import { usd } from '../domain/pricing'
import { ENQUIRY_STATUSES, type BookingEnquiry, type EnquiryStatus } from '../domain/types'
import { addNote, setStatus, useDemoState } from '../store/store'

export function RequestDrawer({ enquiry: e, onClose }: { enquiry: BookingEnquiry; onClose: () => void }) {
  const { availability, enquiries } = useDemoState()
  const ref = useDrawer(onClose)

  // Dock beside the list on wide screens (class read by touch.css); swipe right to dismiss on touch.
  useEffect(() => {
    const shell = document.querySelector('.admin')
    shell?.classList.add('has-drawer')
    const o = ref.current ? Observer.create({ target: ref.current, type: 'touch', lockAxis: true, tolerance: 90, preventDefault: false, onRight: onClose }) : undefined
    return () => { shell?.classList.remove('has-drawer'); o?.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [note, setNote] = useState('')
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const pkg = getPackage(e.packageId)
  const kind = enquiryKind(e)
  const slot = kind ? getSlot(kind, e.arrival, availability, enquiries) : undefined
  const hold = useMemo(() => canHold(e, availability, enquiries), [e, availability, enquiries])
  const holds = HOLDING_STATUSES.includes(e.status)

  const change = (s: EnquiryStatus) => {
    const r = setStatus(e.id, s)
    setMessage(r.ok ? { kind: 'ok', text: `Status updated to ${s}.` } : { kind: 'error', text: r.message })
  }
  const submitNote = () => {
    const r = addNote(e.id, note)
    if (r.ok) { setNote(''); setMessage({ kind: 'ok', text: 'Note added.' }) } else setMessage({ kind: 'error', text: r.message })
  }

  const total = slot ? slot.alreadyReserved + slot.requestHeld : 0

  return (
    <>
      <div className="drawer-scrim" onClick={onClose} aria-hidden="true" />
      <div className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" ref={ref} tabIndex={-1}>
        <div className="drawer-head">
          <div>
            <p className="eyebrow">{e.reference}{e.source === 'example' ? ' · Example record' : e.source === 'guest-demo' ? ' · From the booking page' : ' · Imported'}</p>
            <h2 id="drawer-title">{e.contact.name}</h2>
            <div style={{ marginTop: 6 }}><StatusBadge status={e.status} /></div>
          </div>
          <button type="button" className="btn ghost small" onClick={onClose}>Close</button>
        </div>

        <div className="drawer-body">
          <section aria-labelledby="d-status">
            <h3 id="d-status">Status</h3>
            <div className="status-row" role="group" aria-label="Change status">
              {ENQUIRY_STATUSES.map((s) => {
                const needsRoom = HOLDING_STATUSES.includes(s) && !holds
                const blocked = needsRoom && !hold.ok
                return <button key={s} type="button" className="status-btn" aria-pressed={e.status === s} disabled={blocked} onClick={() => change(s)}>{s}</button>
              })}
            </div>
            <p className="small muted" style={{ marginTop: 10 }}>Offered and Confirmed hold the group's spaces on that date. New, Reviewing and Declined do not.</p>
            {!holds && !hold.ok && <p className="notice error small" style={{ marginTop: 10 }}>Cannot offer or confirm: {slot?.state === 'unavailable' ? 'this date is marked unavailable.' : `only ${hold.remaining} ${hold.remaining === 1 ? 'space is' : 'spaces are'} left for ${e.guests} guests.`} Adjust it in Availability first.</p>}
            <div aria-live="polite" style={{ minHeight: 24, marginTop: 8 }}>
              {message && <span className={message.kind === 'ok' ? 'small' : 'small'} style={{ color: message.kind === 'ok' ? 'var(--forest)' : 'var(--danger)', fontWeight: 560 }}>{message.text}</span>}
            </div>
          </section>

          <section aria-labelledby="d-trip">
            <h3 id="d-trip">Trip</h3>
            <dl className="dl">
              <dt>Package</dt><dd>{pkg?.name}</dd>
              <dt>Arrive</dt><dd>{formatLong(e.arrival)}</dd>
              <dt>Fly out</dt><dd>{pkg ? formatLong(addDays(e.arrival, pkg.nights)) : '—'}</dd>
              <dt>Group</dt><dd>{e.guests} {e.guests === 1 ? 'guest' : 'guests'}{e.singleRooms ? ` · ${e.singleRooms} wanting a single room` : ''}</dd>
              <dt>Indicative total</dt><dd>{usd(e.indicativeTotal)} USD incl. GST <span className="muted small">(estimate at enquiry)</span></dd>
            </dl>
          </section>

          {slot && (
            <section aria-labelledby="d-cap">
              <h3 id="d-cap">That date</h3>
              <div className="slot-box">
                <span><b>{slot.remaining}</b> of {slot.capacity} spaces left{slot.state === 'unavailable' ? ' · date marked unavailable' : ''}</span>
                <div className="meter" role="img" aria-label={`${slot.alreadyReserved} already reserved, ${slot.requestHeld} held by requests, ${slot.requestPending} pending, of ${slot.capacity}`}>
                  <i className="m-res" style={{ width: `${(slot.alreadyReserved / Math.max(1, slot.capacity)) * 100}%` }} />
                  <i className="m-held" style={{ width: `${(slot.requestHeld / Math.max(1, slot.capacity)) * 100}%` }} />
                  <i className="m-pend" style={{ width: `${(Math.min(slot.requestPending, slot.capacity - total) / Math.max(1, slot.capacity)) * 100}%` }} />
                </div>
                <span className="small muted">{slot.alreadyReserved} already reserved (example) · {slot.requestHeld} offered/confirmed · {slot.requestPending} pending requests</span>
              </div>
            </section>
          )}

          <section aria-labelledby="d-guest">
            <h3 id="d-guest">Guest</h3>
            <dl className="dl">
              <dt>Email</dt><dd><a href={`mailto:${e.contact.email}`}>{e.contact.email}</a></dd>
              <dt>Telephone</dt><dd>{e.contact.phone ? <a href={`tel:${e.contact.phone.replace(/[^\d+]/g, '')}`}>{e.contact.phone}</a> : <span className="muted">Not provided</span>}</dd>
              <dt>Requests</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{e.requests || <span className="muted">None</span>}</dd>
              <dt>Received</dt><dd>{formatStampTime(e.createdAt)}</dd>
            </dl>
          </section>

          <section aria-labelledby="d-notes">
            <h3 id="d-notes">Internal notes <span className="muted" style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400 }}>(never shown to the guest)</span></h3>
            {e.notes.length === 0 ? <p className="muted small" style={{ marginBottom: 10 }}>No notes yet.</p> : (
              <div className="notes">{e.notes.map((n) => <div className="note" key={n.id}><time dateTime={n.at}>{formatStampTime(n.at)}</time>{n.text}</div>)}</div>
            )}
            <div className="field">
              <label htmlFor="note" className="sr-only">Add an internal note</label>
              <textarea id="note" className="textarea" style={{ minHeight: 84 }} placeholder="Add an internal note…" value={note} onChange={(ev) => setNote(ev.target.value)} />
              <div><button type="button" className="btn small" onClick={submitNote} disabled={!note.trim()}>Add note</button></div>
            </div>
          </section>

          <section aria-labelledby="d-act">
            <h3 id="d-act">Activity</h3>
            <ul className="activity">{[...e.activity].reverse().map((a, i) => <li key={i}><time dateTime={a.at}>{formatStampTime(a.at)}</time>{a.text}</li>)}</ul>
          </section>
        </div>
      </div>
    </>
  )
}
