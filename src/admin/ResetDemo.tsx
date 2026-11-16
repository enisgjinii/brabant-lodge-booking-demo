import { useState } from 'react'
import { ModalDialog } from '../components/ModalDialog'
import { resetDemo } from '../store/store'

export function ResetDemoButton({ className = 'btn secondary small', label = 'Reset demo data' }: { className?: string; label?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      <ModalDialog open={open} onClose={() => setOpen(false)} title="Reset demo data?" titleId="reset-title"
        footer={<>
          <button type="button" className="btn secondary" onClick={() => setOpen(false)}>Keep my data</button>
          <button type="button" className="btn danger" onClick={() => { resetDemo(); setOpen(false) }}>Reset to example data</button>
        </>}>
        <p>This removes every enquiry, note, status change and availability edit made in this browser, and restores the original fictional example records.</p>
      </ModalDialog>
    </>
  )
}
