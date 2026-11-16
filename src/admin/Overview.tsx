import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { enquiryKind, getSlot } from '../domain/availability'
import { formatMedium, formatShort } from '../domain/dates'
import { getPackage } from '../domain/packages'
import { downloadText, toCsv } from '../domain/csv'
import { enquiriesToRows } from '../domain/enquiries'
import { useDemoState } from '../store/store'
import type { BookingEnquiry } from '../domain/types'

function Row({ e }: { e: BookingEnquiry }) {
  const pkg = getPackage(e.packageId)
  return (
    <li>
      <div>
        <div className="t">{e.contact.name} <span className="muted" style={{ fontWeight: 400 }}>· {e.reference}</span></div>
        <div className="s">{pkg?.name} · arrives {formatMedium(e.arrival)} · {e.guests} {e.guests === 1 ? 'guest' : 'guests'}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <StatusBadge status={e.status} />
        <Link className="btn small secondary" to={`/admin/requests/${e.id}`} aria-label={`Open request ${e.reference} from ${e.contact.name}`}>Open</Link>
      </div>
    </li>
  )
}

export function Overview() {
  const { enquiries, availability } = useDemoState()

  const attention = useMemo(
    () => enquiries.filter((e) => e.status === 'New' || e.status === 'Reviewing')
      .sort((a, b) => (a.status === b.status ? b.createdAt.localeCompare(a.createdAt) : a.status === 'New' ? -1 : 1)),
    [enquiries],
  )
  const offered = useMemo(() => enquiries.filter((e) => e.status === 'Offered').sort((a, b) => a.arrival.localeCompare(b.arrival)), [enquiries])

  const upcoming = useMemo(() => {
    const keys = new Map<string, { kind: 'fishing' | 'aurora'; date: string }>()
    for (const e of enquiries) {
      const kind = enquiryKind(e)
      if (kind && e.status !== 'Declined') keys.set(`${kind}|${e.arrival}`, { kind, date: e.arrival })
    }
    return [...keys.values()].sort((a, b) => a.date.localeCompare(b.date)).map((k) => getSlot(k.kind, k.date, availability, enquiries)).slice(0, 7)
  }, [enquiries, availability])

  const nNew = enquiries.filter((e) => e.status === 'New').length

  return (
    <div className="a-page">
      <header>
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Welcome back, Peter.</h1>
        </div>
      </header>

      <p className="summary-line">
        <em>{attention.length}</em> {attention.length === 1 ? 'request needs' : 'requests need'} review{nNew > 0 ? <> ({nNew} new)</> : null}, and <em>{offered.length}</em> {offered.length === 1 ? 'group is' : 'groups are'} waiting to confirm.
      </p>

      <div className="cols-2">
        <div>
          <section className="section" aria-labelledby="att">
            <h2 id="att">Needs your attention</h2>
            {attention.length === 0 ? <div className="empty">Nothing waiting. New enquiries from the booking page will appear here.</div>
              : <ul className="list">{attention.map((e) => <Row key={e.id} e={e} />)}</ul>}
          </section>
          <section className="section" aria-labelledby="await">
            <h2 id="await">Awaiting a group's confirmation</h2>
            {offered.length === 0 ? <div className="empty">No offers outstanding.</div> : <ul className="list">{offered.map((e) => <Row key={e.id} e={e} />)}</ul>}
          </section>
        </div>

        <div>
          <section className="section" aria-labelledby="up">
            <h2 id="up">Upcoming departures with requests</h2>
            {upcoming.length === 0 ? <div className="empty">No departures have requests yet.</div> : (
              <ul className="list">
                {upcoming.map((s) => (
                  <li key={`${s.kind}${s.date}`}>
                    <div>
                      <div className="t">{formatMedium(s.date)} · {s.kind === 'fishing' ? 'Fishing' : 'Aurora'}</div>
                      <div className="s">{s.alreadyReserved + s.requestHeld} of {s.capacity} spaces taken{s.requestPending > 0 ? ` · ${s.requestPending} more requested` : ''}</div>
                    </div>
                    <div className="small nowrap"><b>{s.remaining}</b> left</div>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ marginTop: 12 }}><Link to="/admin/availability">Manage availability →</Link></p>
          </section>

          <section className="section" aria-labelledby="sheet">
            <h2 id="sheet">Your spreadsheet</h2>
            <p className="muted" style={{ marginBottom: 12 }}>Every request can be exported at any time as a CSV that opens in Excel or Google Sheets, so you never lose access to your records.</p>
            <button type="button" className="btn secondary" onClick={() => downloadText('brabant-lodge-requests.csv', toCsv(enquiriesToRows(enquiries)))}>Export all requests (CSV)</button>
          </section>
          <p className="muted small">Next dates shown: {upcoming.length > 0 ? `${formatShort(upcoming[0].date)} onward` : '—'}. Spaces use example capacity set in Availability.</p>
        </div>
      </div>
    </div>
  )
}
