interface Props {
  id: string
  value: number
  min: number
  max: number
  label: string
  onChange: (n: number) => void
  describedBy?: string
  invalid?: boolean
}

export function Stepper({ id, value, min, max, label, onChange, describedBy, invalid }: Props) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>−</button>
      <input
        id={id} type="number" inputMode="numeric" value={Number.isFinite(value) ? value : ''} min={min} max={max}
        aria-label={label} aria-describedby={describedBy} aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value === '' ? NaN : Math.floor(Number(e.target.value)))}
      />
      <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(clamp((Number.isFinite(value) ? value : min - 1) + 1))}>+</button>
    </div>
  )
}
