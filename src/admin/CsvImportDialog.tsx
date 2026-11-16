import { useMemo, useState } from 'react'
import { ModalDialog } from '../components/ModalDialog'
import { parseCsv } from '../domain/csv'
import { IMPORT_FIELDS, SAMPLE_IMPORT_CSV, guessMapping, validateImport, type ImportField, type Mapping } from '../domain/enquiries'
import { getPackage } from '../domain/packages'
import { importEnquiries, useDemoState } from '../store/store'

export function CsvImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { enquiries, availability } = useDemoState()
  const [text, setText] = useState('')
  const [mapping, setMapping] = useState<Mapping>({})
  const [done, setDone] = useState<number | null>(null)
  const [fileError, setFileError] = useState('')

  const parsed = useMemo(() => (text.trim() ? parseCsv(text) : []), [text])
  const headers = parsed[0] ?? []
  const body = parsed.slice(1)
  const result = useMemo(() => (body.length ? validateImport(body, mapping, enquiries, availability, new Date().toISOString()) : []), [body, mapping, enquiries, availability])
  const valid = result.filter((r) => r.enquiry)

  const load = (csv: string) => { setText(csv); setMapping(guessMapping(parseCsv(csv)[0] ?? [])); setDone(null); setFileError('') }
  const close = () => { setText(''); setMapping({}); setDone(null); setFileError(''); onClose() }

  const onFile = async (file?: File) => {
    if (!file) return
    if (file.size > 2_000_000) { setFileError('That file is larger than 2 MB. For this preview, please use a smaller CSV.'); return }
    try { load(await file.text()) } catch { setFileError('That file could not be read.') }
  }

  const confirm = () => setDone(importEnquiries(valid.map((r) => r.enquiry!)))

  return (
    <ModalDialog open={open} onClose={close} title="Import requests from CSV" titleId="import-title" wide
      footer={done === null ? (
        <>
          <button type="button" className="btn secondary" onClick={close}>Cancel</button>
          <button type="button" className="btn" disabled={valid.length === 0} onClick={confirm}>Import {valid.length} valid {valid.length === 1 ? 'row' : 'rows'}</button>
        </>
      ) : <button type="button" className="btn" onClick={close}>Done</button>}>
      {done !== null ? (
        <div className="notice neutral" role="status"><strong>{done} {done === 1 ? 'request' : 'requests'} imported.</strong> They now appear in Requests with the status from your file (or New).</div>
      ) : (
        <div style={{ display: 'grid', gap: 18 }}>
          <p className="muted">Step 1: choose a CSV exported from Excel or Google Sheets. Step 2: match your columns. Step 3: check the preview. Nothing is imported until you confirm.</p>
          <div className="btn-row" style={{ alignItems: 'center' }}>
            <label className="btn secondary" style={{ cursor: 'pointer' }}>
              Choose CSV file
              <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
            <button type="button" className="btn ghost" onClick={() => load(SAMPLE_IMPORT_CSV)}>Use a sample CSV</button>
          </div>
          {fileError && <p className="notice error" role="alert">{fileError}</p>}
          {!text && <div className="empty">No file loaded. Use the sample to see how mapping and validation work, no real spreadsheet needed.</div>}

          {headers.length > 0 && (
            <>
              <section aria-labelledby="map-h">
                <h3 id="map-h" style={{ fontSize: 20 }}>Match your columns</h3>
                <div className="mapping">
                  {IMPORT_FIELDS.map((f) => (
                    <div className="field" key={f.key}>
                      <label htmlFor={`map-${f.key}`}>{f.label}{f.required ? '' : ' (optional)'}</label>
                      <select id={`map-${f.key}`} className="select" value={mapping[f.key] ?? ''} onChange={(e) => setMapping((m) => { const n = { ...m }; if (e.target.value === '') delete n[f.key as ImportField]; else n[f.key] = Number(e.target.value); return n })}>
                        <option value="">Not mapped</option>
                        {headers.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </section>
              <section aria-labelledby="prev-h">
                <h3 id="prev-h" style={{ fontSize: 20, marginBottom: 6 }}>Preview</h3>
                <p className="small muted" style={{ marginBottom: 10 }}>{valid.length} of {result.length} rows are ready to import. Rows with problems are skipped.</p>
                <div className="table-wrap">
                  <table className="tbl">
                    <thead><tr><th className="plain" scope="col">Row</th><th className="plain" scope="col">Guest</th><th className="plain" scope="col">Package</th><th className="plain" scope="col">Arrival</th><th className="plain" scope="col">Group</th><th className="plain" scope="col">Result</th></tr></thead>
                    <tbody>
                      {result.map((r) => (
                        <tr key={r.line} style={{ cursor: 'default' }} className={r.errors.length ? 'row-bad' : r.warnings.length ? 'row-warn' : 'row-ok'}>
                          <td>{r.line}</td>
                          <td>{r.values.name}<span className="sub">{r.values.email}</span></td>
                          <td>{r.enquiry ? getPackage(r.enquiry.packageId)?.name : r.values.package}</td>
                          <td>{r.enquiry?.arrival ?? r.values.arrival}</td>
                          <td>{r.values.guests}</td>
                          <td>{r.errors.length ? <span style={{ color: 'var(--danger)' }}><b>Skipped:</b> {r.errors.join(' ')}</span> : <><span className="okmark">Ready</span>{r.warnings.length ? <span className="sub">{r.warnings.join(' ')}</span> : null}</>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </ModalDialog>
  )
}
