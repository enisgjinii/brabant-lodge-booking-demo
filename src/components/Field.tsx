import type { ReactNode } from 'react'

interface Props {
  id: string
  label: string
  optional?: boolean
  hint?: string
  error?: string
  children: (aria: { 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode
}

export function Field({ id, label, optional, hint, error, children }: Props) {
  const described = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="opt"> (optional)</span>}</label>
      {children({ 'aria-describedby': described, 'aria-invalid': error ? true : undefined })}
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="error" id={`${id}-error`}>{error}</span>}
    </div>
  )
}
