import { useEffect, useMemo, useRef, useState } from 'react'
import { Field } from '../components/Field'
import { Stepper } from '../components/Stepper'
import { DatePicker } from './DatePicker'
import { SummaryPanel } from './SummaryPanel'
import { ReviewDialog } from './ReviewDialog'
import { SuccessView } from './SuccessView'
import { KIND_DETAILS, MAX_GUESTS, SEASONS, getPackage, packagesOfKind } from '../domain/packages'
import { addDays, monthStart } from '../domain/dates'
import { estimatePrice, usd } from '../domain/pricing'
import { isInSeason } from '../domain/availability'
import { validateDraft, type DraftErrors, type DraftField, type EnquiryDraft } from '../domain/validation'
import { useSlotResolver } from '../store/hooks'
import { submitEnquiry, useDemoState } from '../store/store'
import type { BookingEnquiry, TripKind } from '../domain/types'

const EMPTY: EnquiryDraft = { packageId: '', arrival: '', guests: 2, singleRooms: 0, name: '', email: '', phone: '', requests: '', acknowledged: false }

const FIELD_ORDER: DraftField[] = ['packageId', 'arrival', 'guests', 'singleRooms', 'name', 'email', 'phone', 'requests', 'acknowledged']
const FIELD_ID: Record<DraftField, string> = {
  packageId: 'pkg-fishing-5', arrival: 'date-picker', guests: 'guests', singleRooms: 'single-rooms', name: 'name', email: 'email', phone: 'phone', requests: 'requests', acknowledged: 'ack',
}

export function BookingWorkspace({ preselect }: { preselect: { packageId: string; nonce: number } | null }) {
  const { availability, enquiries } = useDemoState()
  const resolve = useSlotResolver()
  const [draft, setDraft] = useState<EnquiryDraft>(EMPTY)
  const [month, setMonth] = useState(monthStart(SEASONS.fishing.start))
  const [touched, setTouched] = useState<Set<DraftField>>(new Set())
  const [attempted, setAttempted] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [sending, setSending] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [done, setDone] = useState<BookingEnquiry | null>(null)
  const summaryRef = useRef<HTMLDivElement>(null)

  const pkg = getPackage(draft.packageId)
  const errors = useMemo(() => validateDraft(draft, availability, enquiries), [draft, availability, enquiries])
  const show = (f: DraftField): string | undefined => (attempted || touched.has(f) ? errors[f] : undefined)
  const touch = (f: DraftField) => setTouched((t) => (t.has(f) ? t : new Set(t).add(f)))

  const update = <K extends keyof EnquiryDraft>(key: K, value: EnquiryDraft[K]) => setDraft((d) => ({ ...d, [key]: value }))

  const choosePackage = (id: string) => {
    const next = getPackage(id)
    if (!next) return
    setDraft((d) => {
      const keep = d.arrival && isInSeason(next.kind, d.arrival, next.nights) ? d.arrival : ''
      return { ...d, packageId: id, arrival: keep, singleRooms: Math.min(d.singleRooms, d.guests) }
    })
    if (!pkg || pkg.kind !== next.kind || !draft.arrival) setMonth(monthStart(SEASONS[next.kind].start))
  }

  useEffect(() => {
    if (preselect) {
      choosePackage(preselect.packageId)
      setDone(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselect?.nonce])

  const guestsNum = Number.isFinite(draft.guests) ? draft.guests : 0
  const estimate = pkg ? estimatePrice(pkg, guestsNum, draft.singleRooms) : undefined
  const slot = pkg && draft.arrival ? resolve(pkg.kind, draft.arrival, pkg.nights) : undefined
  const departure = pkg && draft.arrival ? addDays(draft.arrival, pkg.nights) : undefined

  const onReview = () => {
    setAttempted(true)
    const keys = FIELD_ORDER.filter((f) => errors[f])
    if (keys.length > 0) {
      requestAnimationFrame(() => document.getElementById('error-summary')?.focus())
      return
    }
    setSubmitError(null)
    setReviewing(true)
  }

  const onSubmit = () => {
    setSending(true)
    setSubmitError(null)
    // Short delay stands in for a network call so the loading state is visible in the demo.
    window.setTimeout(() => {
      const result = submitEnquiry(draft)
      setSending(false)
      if (result.ok) {
        setReviewing(false)
        setDone(result.enquiry)
        requestAnimationFrame(() => document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' }))
      } else {
        const first = Object.values(result.errors as DraftErrors)[0]
        setSubmitError(first ?? 'Something went wrong. Please review your details.')
      }
    }, 700)
  }

  const reset = () => {
    setDraft(EMPTY); setTouched(new Set()); setAttempted(false); setDone(null)
    document.getElementById('trips')?.scrollIntoView({ behavior: 'smooth' })
  }

  if (done) return <SuccessView enquiry={done} onAnother={reset} />

  const errorList = attempted ? FIELD_ORDER.filter((f) => errors[f]) : []
  const maxSingles = Math.max(0, Number.isFinite(draft.guests) ? draft.guests : 0)

  return (
    <div className="workspace">
      <div className="panel">
        {/* 1 — Trip */}
        <section className="step" aria-labelledby="s1">
          <div className="step-head"><span className="n">1</span><h3 id="s1">Trip</h3></div>
          <div className="pkg-choice" role="radiogroup" aria-label="Trip" aria-describedby={show('packageId') ? 'pkg-error' : undefined}>
            {(['fishing', 'aurora'] as TripKind[]).map((kind) => (
              <div key={kind} className="pkg-group">
                <span className="gl">{KIND_DETAILS[kind].title} · {SEASONS[kind].months}</span>
                <div className="radio-cards">
                  {packagesOfKind(kind).map((p) => (
                    <label key={p.id} className="radio-card">
                      <input id={`pkg-${p.id}`} type="radio" name="package" value={p.id} checked={draft.packageId === p.id} onChange={() => choosePackage(p.id)} />
                      <span className="face"><b>{p.nights} nights</b><span>{usd(p.priceUsd)} per person</span></span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {show('packageId') && <p className="field" style={{ marginTop: 8 }}><span className="error" id="pkg-error">{show('packageId')}</span></p>}
        </section>

        {/* 2 — Dates */}
        <section className="step" aria-labelledby="s2" id="date-picker">
          <div className="step-head"><span className="n">2</span><h3 id="s2">Preferred arrival date</h3></div>
          {pkg ? (
            <DatePicker pkg={pkg} month={month} onMonthChange={setMonth} arrival={draft.arrival}
              onSelect={(d) => { update('arrival', d); touch('arrival') }}
              resolve={(date, nights) => resolve(pkg.kind, date, nights)} error={show('arrival')} />
          ) : (
            <div className="empty">Choose a trip above to see example dates for its season.</div>
          )}
        </section>

        {/* 3 — Group */}
        <section className="step" aria-labelledby="s3">
          <div className="step-head"><span className="n">3</span><h3 id="s3">Your group</h3></div>
          <div className="group-grid">
            <div className="field">
              <label htmlFor="guests">Number of guests</label>
              <Stepper id="guests" label="guests" value={draft.guests} min={1} max={MAX_GUESTS}
                onChange={(n) => { setDraft((d) => ({ ...d, guests: n, singleRooms: Math.min(d.singleRooms, Number.isFinite(n) ? n : 0) })); touch('guests') }}
                describedBy={show('guests') ? 'guests-error' : 'guests-hint'} invalid={!!show('guests')} />
              {show('guests') ? <span className="error" id="guests-error">{show('guests')}</span>
                : <span className="hint" id="guests-hint">Online enquiries cover up to {MAX_GUESTS} guests. {pkg?.kind === 'aurora' ? 'Aurora trips operate with 6 to 12 guests in total.' : 'For a larger group, mention it in your request.'}</span>}
            </div>
            <div className="field">
              <label htmlFor="single-rooms">Guests who want a room to themselves</label>
              <Stepper id="single-rooms" label="single rooms" value={draft.singleRooms} min={0} max={maxSingles} onChange={(n) => update('singleRooms', Number.isFinite(n) ? n : 0)} describedBy="single-hint" />
              <span className="hint" id="single-hint">{pkg ? `Published surcharge: ${pkg.singleSurchargePercent}% of the per-person price. Rooms are allocated by the lodge.` : 'Prices assume double occupancy. A single-occupancy surcharge applies.'}</span>
            </div>
          </div>
        </section>

        {/* 4 — Details */}
        <section className="step" aria-labelledby="s4">
          <div className="step-head"><span className="n">4</span><h3 id="s4">Your details</h3></div>

          {errorList.length > 0 && (
            <div className="notice error error-summary" id="error-summary" role="alert" tabIndex={-1}>
              <strong>Please fix {errorList.length === 1 ? 'this' : 'these'} before reviewing:</strong>
              <ul>
                {errorList.map((f) => <li key={f}><a href={`#${FIELD_ID[f]}`} onClick={(e) => { e.preventDefault(); const el = document.getElementById(FIELD_ID[f]); el?.scrollIntoView({ block: 'center' }); (el as HTMLElement | null)?.focus?.() }}>{errors[f]}</a></li>)}
              </ul>
            </div>
          )}

          <div className="form-grid">
            <Field id="name" label="Full name" error={show('name')}>
              {(a) => <input id="name" className="input" autoComplete="name" value={draft.name} onChange={(e) => update('name', e.target.value)} onBlur={() => touch('name')} {...a} />}
            </Field>
            <Field id="email" label="Email" error={show('email')}>
              {(a) => <input id="email" className="input" type="email" autoComplete="email" inputMode="email" value={draft.email} onChange={(e) => update('email', e.target.value)} onBlur={() => touch('email')} {...a} />}
            </Field>
            <Field id="phone" label="Telephone" optional hint="Include the country code if you are outside Canada." error={show('phone')}>
              {(a) => <input id="phone" className="input" type="tel" autoComplete="tel" inputMode="tel" value={draft.phone} onChange={(e) => update('phone', e.target.value)} onBlur={() => touch('phone')} {...a} />}
            </Field>
            <div className="field" aria-hidden="true" />
            <div className="full">
              <Field id="requests" label="Additional requests" optional hint="Dietary needs, large-group questions, mobility, special occasions, anything you would like the lodge to know." error={show('requests')}>
                {(a) => <textarea id="requests" className="textarea" maxLength={1100} value={draft.requests} onChange={(e) => update('requests', e.target.value)} {...a} />}
              </Field>
            </div>
            <div className="full field">
              <label className="check">
                <input id="ack" type="checkbox" checked={draft.acknowledged} onChange={(e) => update('acknowledged', e.target.checked)} aria-describedby={show('acknowledged') ? 'ack-error' : undefined} aria-invalid={show('acknowledged') ? true : undefined} />
                <span>I understand this is an enquiry. Brabant Lodge confirms availability, the final price and the booking.</span>
              </label>
              {show('acknowledged') && <span className="error" id="ack-error">{show('acknowledged')}</span>}
            </div>
          </div>
        </section>

        <div className="submit-row">
          <button type="button" className="btn" onClick={onReview}>Review your enquiry</button>
          <span className="muted small">You will see everything again before anything is sent.</span>
        </div>
      </div>

      <div ref={summaryRef}>
        <SummaryPanel pkg={pkg} arrival={draft.arrival} departure={departure} slot={slot} guests={draft.guests} estimate={estimate} />
      </div>

      <div className="mini-bar" role="region" aria-label="Enquiry total">
        <div>
          <b>{pkg ? pkg.name : 'No trip chosen yet'}</b>
          <span>{pkg && estimate && estimate.guests > 0 ? `${estimate.guests} ${estimate.guests === 1 ? 'guest' : 'guests'} · ${usd(estimate.total)} indicative` : 'Choose a trip to see an indicative price'}</span>
        </div>
        <button type="button" className="btn small" onClick={onReview}>Review enquiry</button>
      </div>

      {reviewing && pkg && estimate && departure && (
        <ReviewDialog open={reviewing} onClose={() => !sending && setReviewing(false)} draft={draft} pkg={pkg} estimate={estimate} departure={departure}
          sending={sending} error={submitError} onSubmit={onSubmit} />
      )}
    </div>
  )
}
