import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { RequestDrawer } from './RequestDrawer'
import { CsvImportDialog } from './CsvImportDialog'
import { addDays, formatMedium, formatShort, formatStamp } from '../domain/dates'
import { PACKAGES, getPackage } from '../domain/packages'
import { downloadText, toCsv } from '../domain/csv'
import { enquiriesToRows } from '../domain/enquiries'
import { ENQUIRY_STATUSES, type BookingEnquiry, type EnquiryStatus } from '../domain/types'
import { useDemoState } from '../store/store'

type SortKey = 'reference' | 'name' | 'package' | 'arrival' | 'guests' | 'status' | 'updated'

const cmp: Record<SortKey, (a: BookingEnquiry, b: BookingEnquiry) => number> = {
  reference: (a, b) => a.reference.localeCompare(b.reference),
  name: (a, b) => a.contact.name.localeCompare(b.contact.name),
  package: (a, b) => (getPackage(a.packageId)?.name ?? '').localeCompare(getPackage(b.packageId)?.name ?? ''),
  arrival: (a, b) => a.arrival.localeCompare(b.arrival),
  guests: (a, b) => a.guests - b.guests,
  status: (a, b) => ENQUIRY_STATUSES.indexOf(a.status) - ENQUIRY_STATUSES.indexOf(b.status),
  updated: (a, b) => a.updatedAt.localeCompare(b.updatedAt),
}

export function Requests() {
  const { enquiries } = useDemoState()
  const { id } = useParams()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<EnquiryStatus | 'All'>('All')
  const [pkg, setPkg] = useState('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'updated', dir: 'desc' })
  const [importing, setImporting] = useState(false)

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: enquiries.length }
    for (const s of ENQUIRY_STATUSES) c[s] = enquiries.filter((e) => e.status === s).length
    return c
  }, [enquiries])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = enquiries.filter((e) =>
      (status === 'All' || e.status === status) &&
      (pkg === 'all' || e.packageId === pkg) &&
      (!q || [e.reference, e.contact.name, e.contact.email, e.requests, getPackage(e.packageId)?.name ?? ''].some((t) => t.toLowerCase().includes(q))))
    const sorted = [...filtered].sort(cmp[sort.key])
    return sort.dir === 'desc' ? sorted.reverse() : sorted
  }, [enquiries, query, status, pkg, sort])

  const open = enquiries.find((e) => e.id === id)
  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'updated' ? 'desc' : 'asc' }))
  const th = (key: SortKey, label: string, cls = '') => (
    <th scope="col" className={cls} aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => toggleSort(key)}>{label}<span aria-hidden="true">{sort.key === key ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</span></button>
    </th>
  )

  return (
    <div className="a-page">
      <header>
        <div>
          <p className="eyebrow">Requests</p>
          <h1>Booking requests</h1>
          <p className="a-lede">Every enquiry from the booking page lands here. Open one to read the details, add a note and update its status.</p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn secondary" onClick={() => setImporting(true)}>Import CSV…</button>
          <button type="button" className="btn" onClick={() => downloadText('brabant-lodge-requests.csv', toCsv(enquiriesToRows(rows)))} disabled={rows.length === 0}>Export {rows.length} {rows.length === 1 ? 'request' : 'requests'} (CSV)</button>
        </div>
      </header>

      <div className="chips" role="group" aria-label="Filter by status">
        {(['All', ...ENQUIRY_STATUSES] as const).map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={status === s} onClick={() => setStatus(s)}>{s}<span className="c">{counts[s]}</span></button>
        ))}
      </div>

      <div className="toolbar">
        <input className="input grow" type="search" placeholder="Search name, email, reference, requests…" aria-label="Search requests" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="select" aria-label="Filter by package" value={pkg} onChange={(e) => setPkg(e.target.value)}>
          <option value="all">All packages</option>
          {PACKAGES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        {(query || status !== 'All' || pkg !== 'all') && <button type="button" className="btn ghost small" onClick={() => { setQuery(''); setStatus('All'); setPkg('all') }}>Clear filters</button>}
      </div>

      {rows.length === 0 ? (
        <div className="empty">{enquiries.length === 0 ? 'No requests yet. Submit one from the guest booking page.' : 'No requests match these filters.'}</div>
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                {th('reference', 'Reference')}{th('name', 'Guest')}{th('package', 'Package')}{th('arrival', 'Dates')}{th('guests', 'Group')}{th('status', 'Status')}{th('updated', 'Updated', 'col-updated')}
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => {
                const p = getPackage(e.packageId)
                return (
                  <tr key={e.id} className={`${e.status === 'New' ? 'is-new' : ''}${e.id === id ? ' active' : ''}`} onClick={() => navigate(`/admin/requests/${e.id}`)}>
                    <td data-label="Reference">
                      <button type="button" className="ref" onClick={(ev) => { ev.stopPropagation(); navigate(`/admin/requests/${e.id}`) }} aria-label={`Open request ${e.reference}`}>{e.reference}</button>
                      {e.source === 'example' && <span className="sub ex">Example record</span>}
                    </td>
                    <td data-label="Guest"><b>{e.contact.name}</b><span className="sub">{e.contact.email}</span></td>
                    <td data-label="Package">{p?.name}</td>
                    <td data-label="Dates" className="nowrap">{formatShort(e.arrival)} – {formatMedium(addDays(e.arrival, p?.nights ?? 0))}</td>
                    <td data-label="Group" className="num">{e.guests}</td>
                    <td data-label="Status"><StatusBadge status={e.status} /></td>
                    <td data-label="Updated" className="col-updated muted">{formatStamp(e.updatedAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {id && !open && (
        <div className="notice error" style={{ marginTop: 16 }} role="alert">That request could not be found — it may have been removed by a demo reset. <button type="button" className="btn ghost small" onClick={() => navigate('/admin/requests')}>Back to requests</button></div>
      )}
      {open && <RequestDrawer enquiry={open} onClose={() => navigate('/admin/requests')} />}
      <CsvImportDialog open={importing} onClose={() => setImporting(false)} />
    </div>
  )
}
