import { useState } from 'react'
import { Stepper } from '../components/Stepper'
import { CsvImportDialog } from './CsvImportDialog'
import { ResetDemoButton } from './ResetDemo'
import { downloadText, toCsv } from '../domain/csv'
import { availabilityToRows, enquiriesToRows } from '../domain/enquiries'
import { setDefaultCapacity, useDemoState } from '../store/store'

export function Settings() {
  const { availability, enquiries } = useDemoState()
  const [importing, setImporting] = useState(false)
  return (
    <div className="a-page">
      <header>
        <div>
          <p className="eyebrow">Settings</p>
          <h1>Settings and data</h1>
        </div>
      </header>

      <div className="setting-block">
        <div><h2>Capacity per departure</h2><p className="muted">Placeholder numbers for the demonstration. Brabant Lodge's real capacity per trip type isn't known to this preview — Peter sets it here, and can still override single dates in Availability.</p></div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          <div className="field"><label htmlFor="cap-f">Fishing</label><Stepper id="cap-f" label="fishing capacity" value={availability.defaults.fishing} min={1} max={60} onChange={(n) => Number.isFinite(n) && setDefaultCapacity('fishing', n)} /></div>
          <div className="field"><label htmlFor="cap-a">Aurora</label><Stepper id="cap-a" label="aurora capacity" value={availability.defaults.aurora} min={1} max={12} onChange={(n) => Number.isFinite(n) && setDefaultCapacity('aurora', n)} /><span className="hint">The website lists 6 to 12 guests for aurora trips.</span></div>
        </div>
      </div>

      <div className="setting-block">
        <div><h2>Spreadsheet</h2><p className="muted">Records stay portable. Export to Excel or Google Sheets at any time, and bring existing rows in from a CSV while you move across gradually.</p></div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => downloadText('brabant-lodge-requests.csv', toCsv(enquiriesToRows(enquiries)))}>Export requests (CSV)</button>
            <button type="button" className="btn secondary" onClick={() => downloadText('brabant-lodge-availability.csv', toCsv(availabilityToRows(availability, enquiries)))}>Export availability (CSV)</button>
            <button type="button" className="btn secondary" onClick={() => setImporting(true)}>Import CSV…</button>
          </div>
          <p className="small muted">Import shows a preview first: you map your columns, see what is valid and what is not, and nothing changes until you confirm. A real customer spreadsheet is never needed to run this demo.</p>
        </div>
      </div>

      <div className="setting-block">
        <div><h2>Demo data</h2><p className="muted">Where this preview keeps its information.</p></div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <p>Everything — enquiries, notes, statuses and availability edits — is stored in <b>this browser only</b>. Another browser or device sees its own separate copy. It is not a shared database. The example guests are fictional.</p>
          <div><ResetDemoButton className="btn danger" label="Reset demo data" /></div>
        </div>
      </div>

      <div className="setting-block">
        <div><h2>Security</h2></div>
        <p>This dashboard has no login because it is a preview. A live version would sit behind real authentication, with server-side authorization on every request, before any guest information is stored.</p>
      </div>

      <div className="setting-block">
        <div><h2>Possible later phase</h2><p className="muted">Not part of the initial scope and not built here.</p></div>
        <ul className="later">
          <li>Online deposit payments</li><li>Automated invoices and receipts</li><li>Email notifications to guests and staff</li><li>Fuller guest records and travel documents</li><li>Rules for overlapping stays, boats and flights</li>
        </ul>
      </div>
      <CsvImportDialog open={importing} onClose={() => setImporting(false)} />
    </div>
  )
}
