import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarGrid, type DayView } from '../components/CalendarGrid'
import { Stepper } from '../components/Stepper'
import { StatusBadge } from '../components/StatusBadge'
import { STATE_LABEL, getSlot, minCapacity } from '../domain/availability'
import { formatLong, formatMonth, monthCells, monthStart } from '../domain/dates'
import { SEASONS } from '../domain/packages'
import { downloadText, toCsv } from '../domain/csv'
import { availabilityToRows } from '../domain/enquiries'
import { clearOverride, setCapacityForDates, setOverride, useDemoState } from '../store/store'
import type { TripKind } from '../domain/types'

export function AvailabilityManager() {
  const { availability, enquiries } = useDemoState()
  const [kind, setKind] = useState<TripKind>('fishing')
  const [month, setMonth] = useState(monthStart(SEASONS.fishing.start))
  const [selected, setSelected] = useState<string>('')
  const [bulk, setBulk] = useState(availability.defaults.fishing)
  const [msg, setMsg] = useState<string>('')

  const season = SEASONS[kind]
  const slot = selected ? getSlot(kind, selected, availability, enquiries) : undefined
  const floor = selected ? minCapacity(kind, selected, availability, enquiries) : 0
  const here = useMemo(() => enquiries.filter((e) => e.arrival === selected && e.status !== 'Declined' && (e.packageId.startsWith(kind))), [enquiries, selected, kind])

  const switchKind = (k: TripKind) => { setKind(k); setMonth(monthStart(SEASONS[k].start)); setSelected(''); setBulk(availability.defaults[k]); setMsg('') }

  const describe = (date: string): DayView => {
    const s = getSlot(kind, date, availability, enquiries)
    const used = s.alreadyReserved + s.requestHeld
    const text = s.state === 'outside' ? '' : s.state === 'unavailable' ? 'Closed' : `${used}/${s.capacity}`
    return {
      className: `${s.state}${date === selected ? ' selected' : ''}`,
      label: `${formatLong(date)}. ${STATE_LABEL[s.state]}. ${s.state === 'outside' ? '' : `${used} of ${s.capacity} spaces taken, ${s.remaining} left${s.requestPending ? `, ${s.requestPending} guests pending` : ''}.`}`,
      content: (<><span className="d">{Number(date.slice(8))}{s.requestPending > 0 && <span className="pend-dot" aria-hidden="true" />}</span><span className="s">{text}</span></>),
    }
  }

  const monthDates = monthCells(month).filter((d): d is string => !!d && d >= season.start && d <= season.end)

  const applyBulk = () => {
    const adjusted = setCapacityForDates(kind, monthDates, bulk)
    setMsg(`Capacity set to ${bulk} for ${monthDates.length} dates in ${formatMonth(month)}${adjusted ? `; ${adjusted} could not go that low because spaces are already held.` : '.'}`)
  }

  const patch = (p: Parameters<typeof setOverride>[2]) => { const r = setOverride(kind, selected, p); setMsg(r.ok ? '' : r.message) }

  return (
    <div className="a-page">
      <header>
        <div>
          <p className="eyebrow">Availability</p>
          <h1>Dates and capacity</h1>
          <p className="a-lede">Example capacity for each arrival date. Changes here immediately change what guests see on the booking page. Capacity is a placeholder until the lodge sets the real numbers.</p>
        </div>
        <button type="button" className="btn secondary" onClick={() => downloadText('brabant-lodge-availability.csv', toCsv(availabilityToRows(availability, enquiries)))}>Export availability (CSV)</button>
      </header>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Trip type">
          {(['fishing', 'aurora'] as const).map((k) => <button key={k} role="tab" type="button" aria-selected={kind === k} onClick={() => switchKind(k)}>{SEASONS[k].label}</button>)}
        </div>
        <span className="muted small">{season.months} · default capacity {availability.defaults[kind]} per departure (<Link to="/admin/settings">change</Link>)</span>
      </div>

      <div className="cols-2">
        <div>
          <CalendarGrid month={month} onMonthChange={setMonth} minMonth={monthStart(season.start)} maxMonth={monthStart(season.end)}
            selected={selected || undefined} describe={describe} cellClass="cell-admin" caption={`${season.label} departures`}
            onSelect={(d) => { if (getSlot(kind, d, availability, enquiries).state !== 'outside') { setSelected(d); setMsg('') } }} />
          <div className="legend">
            <span><i className="open" /> Spaces available</span><span><i className="limited" /> Limited</span><span><i className="full" /> Full</span><span><i className="unavailable" /> Marked unavailable</span>
            <span><span className="pend-dot" /> Pending requests</span>
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>Each cell shows spaces taken / capacity for groups <em>arriving</em> that day. How overlapping stays share the lodge's beds, boats and planes is a rule still to be confirmed with the lodge.</p>

          <div className="editor" style={{ marginTop: 24 }}>
            <h2 style={{ fontSize: 20 }}>Set capacity for {formatMonth(month)}</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'end' }}>
              <div className="field"><label htmlFor="bulk">Spaces per departure</label><Stepper id="bulk" label="capacity for the month" value={bulk} min={1} max={60} onChange={(n) => Number.isFinite(n) && setBulk(n)} /></div>
              <button type="button" className="btn secondary" onClick={applyBulk}>Apply to {monthDates.length} dates</button>
            </div>
          </div>
        </div>

        <div>
          {!slot ? (
            <div className="empty">Select a date on the calendar to edit its capacity, mark it unavailable or add a note.</div>
          ) : (
            <div className="editor" role="region" aria-label={`Edit ${formatLong(selected)}`}>
              <div>
                <p className="eyebrow">{season.label}</p>
                <h2>{formatLong(selected)}</h2>
                <p className="muted small" style={{ marginTop: 4 }}>{STATE_LABEL[slot.state]}{slot.state === 'unavailable' ? '' : ` · ${slot.remaining} left`}</p>
              </div>
              <div className="num-row">
                <div className="field">
                  <label htmlFor="cap">Capacity</label>
                  <Stepper id="cap" label="capacity" value={slot.capacity} min={Math.max(1, floor)} max={60} onChange={(n) => Number.isFinite(n) && patch({ capacity: n })} />
                  <span className="hint">Minimum {Math.max(1, floor)} (already held)</span>
                </div>
                <div className="field">
                  <label htmlFor="res">Already reserved</label>
                  <Stepper id="res" label="already reserved" value={slot.alreadyReserved} min={0} max={Math.max(0, slot.capacity - slot.requestHeld)} onChange={(n) => Number.isFinite(n) && patch({ alreadyReserved: n })} />
                  <span className="hint">Example: bookings kept elsewhere</span>
                </div>
              </div>
              <dl className="dl" style={{ gridTemplateColumns: '1fr auto' }}>
                <dt>Held by offered / confirmed</dt><dd>{slot.requestHeld}</dd>
                <dt>Pending (new / reviewing)</dt><dd>{slot.requestPending}</dd>
                <dt>Remaining</dt><dd><b>{slot.remaining}</b></dd>
              </dl>
              <label className="check">
                <input type="checkbox" checked={!!availability.overrides[`${kind}|${selected}`]?.blocked} onChange={(e) => patch({ blocked: e.target.checked })} />
                <span>Mark this date unavailable<br /><span className="muted small">Guests will see it as closed and cannot request it.</span></span>
              </label>
              <div className="field">
                <label htmlFor="slot-note">Internal note <span className="opt">(optional)</span></label>
                <input id="slot-note" className="input" value={availability.overrides[`${kind}|${selected}`]?.note ?? ''} onChange={(e) => patch({ note: e.target.value })} placeholder="e.g. private group, maintenance" />
              </div>
              {msg && <p className="notice error small" role="alert">{msg}</p>}
              {here.length > 0 && (
                <div>
                  <p className="eyebrow" style={{ marginBottom: 8 }}>Requests for this date</p>
                  <ul className="list">
                    {here.map((r) => <li key={r.id}><div><div className="t">{r.contact.name}</div><div className="s">{r.guests} guests · <StatusBadge status={r.status} /></div></div><Link className="btn small secondary" to={`/admin/requests/${r.id}`}>Open</Link></li>)}
                  </ul>
                </div>
              )}
              <div><button type="button" className="btn ghost small" onClick={() => { clearOverride(kind, selected); setMsg('') }}>Reset this date to defaults</button></div>
            </div>
          )}
          {!slot && msg && <p className="notice small" style={{ marginTop: 12 }} role="status">{msg}</p>}
        </div>
      </div>
    </div>
  )
}
