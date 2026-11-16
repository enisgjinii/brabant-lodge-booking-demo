import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatMedium, formatStamp } from '../domain/dates'
import { getPackage } from '../domain/packages'
import { useDemoState } from '../store/store'

export function Guests() {
  const { enquiries } = useDemoState()
  const [q, setQ] = useState('')

  const guests = useMemo(() => {
    const byEmail = new Map<string, typeof enquiries>()
    for (const e of enquiries) {
      const k = e.contact.email.toLowerCase()
      byEmail.set(k, [...(byEmail.get(k) ?? []), e])
    }
    return [...byEmail.values()].map((list) => {
      const sorted = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return { latest: sorted[0], count: list.length }
    }).sort((a, b) => a.latest.contact.name.localeCompare(b.latest.contact.name))
  }, [enquiries])

  const term = q.trim().toLowerCase()
  const shown = guests.filter((g) => !term || [g.latest.contact.name, g.latest.contact.email, g.latest.contact.phone].some((t) => t.toLowerCase().includes(term)))

  return (
    <div className="a-page">
      <header>
        <div>
          <p className="eyebrow">Guests</p>
          <h1>Guest contacts</h1>
          <p className="a-lede">A simple contact list built from enquiries, one row per email address. Fuller guest records (travel details, documents, history) would be a later phase.</p>
        </div>
      </header>
      <div className="toolbar"><input className="input grow" type="search" placeholder="Search name, email or phone…" aria-label="Search guests" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {shown.length === 0 ? <div className="empty">{guests.length === 0 ? 'No guests yet. They appear here when an enquiry is submitted.' : 'No guests match that search.'}</div> : (
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th className="plain" scope="col">Guest</th><th className="plain" scope="col">Telephone</th><th className="plain" scope="col">Latest request</th><th className="plain" scope="col">Enquiries</th><th className="plain" scope="col"><span className="sr-only">Open</span></th></tr></thead>
            <tbody>
              {shown.map(({ latest, count }) => (
                <tr key={latest.contact.email.toLowerCase()} style={{ cursor: 'default' }}>
                  <td data-label="Guest"><b>{latest.contact.name}</b><span className="sub"><a href={`mailto:${latest.contact.email}`}>{latest.contact.email}</a></span></td>
                  <td data-label="Telephone">{latest.contact.phone || <span className="muted">—</span>}</td>
                  <td data-label="Latest request">{getPackage(latest.packageId)?.name}<span className="sub">{formatMedium(latest.arrival)} · {latest.guests} guests · received {formatStamp(latest.createdAt)}</span></td>
                  <td data-label="Enquiries" className="num">{count}</td>
                  <td><Link className="btn small secondary" to={`/admin/requests/${latest.id}`} aria-label={`Open latest request from ${latest.contact.name}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
