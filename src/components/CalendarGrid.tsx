import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { gsap, MOTION_OK, Observer, useGSAP } from '../motion/gsap'
import { addDays, addMonths, formatMonth, monthCells, monthStart } from '../domain/dates'

export interface DayView {
  className: string
  /** Full accessible description, e.g. "Tuesday, June 15, 2027. Example availability: 8 spaces." */
  label: string
  content: ReactNode
  mark?: string
}

interface Props {
  month: string
  onMonthChange: (month: string) => void
  minMonth: string
  maxMonth: string
  selected?: string
  describe: (date: string) => DayView
  onSelect: (date: string) => void
  caption: string
  cellClass?: string
}

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Accessible month grid: roving tabindex, arrow/Home/End/PageUp/PageDown keys, buttons for every day. */
export function CalendarGrid({ month, onMonthChange, minMonth, maxMonth, selected, describe, onSelect, caption, cellClass = '' }: Props) {
  const cells = monthCells(month)
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
  const [focus, setFocus] = useState<string>(selected && selected.startsWith(month.slice(0, 7)) ? selected : monthStart(month))
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const pendingFocus = useRef(false)
  const box = useRef<HTMLDivElement>(null)
  const prevMonth = useRef(month)
  const live = useRef({ month, minMonth, maxMonth, onMonthChange })
  live.current = { month, minMonth, maxMonth, onMonthChange }

  // Touch: swipe the grid left/right to move between months (iPad / iPhone).
  useGSAP(() => {
    if (!box.current) return
    const o = Observer.create({
      target: box.current, type: 'touch', lockAxis: true, tolerance: 60, preventDefault: false,
      onLeft: () => { const l = live.current; const n = addMonths(l.month, 1); if (n <= l.maxMonth) l.onMonthChange(n) },
      onRight: () => { const l = live.current; const n = addMonths(l.month, -1); if (n >= l.minMonth) l.onMonthChange(n) },
    })
    return () => o.kill()
  }, { scope: box })

  // Cells ripple in when the month changes.
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const dir = month > prevMonth.current ? 1 : month < prevMonth.current ? -1 : 0
      prevMonth.current = month
      gsap.from('.cal-cell:not(.pad)', { opacity: 0, x: dir * 36, y: dir ? 0 : 10, scale: dir ? 1 : 0.94, duration: 0.55, ease: 'power3.out', stagger: { each: 0.011, from: dir < 0 ? 'end' : 'start' }, clearProps: 'opacity,transform' })
    })
    return () => mm.revert()
  }, { scope: box, dependencies: [month] })

  // When the visible month changes, keep the roving focus target inside it.
  useEffect(() => {
    if (!focus.startsWith(month.slice(0, 7))) setFocus(selected && selected.startsWith(month.slice(0, 7)) ? selected : monthStart(month))
  }, [month, focus, selected])
  useEffect(() => {
    if (pendingFocus.current) { refs.current[focus]?.focus(); pendingFocus.current = false }
  }, [focus, month])

  const move = (date: string) => {
    const m = monthStart(date)
    if (m < minMonth || m > maxMonth) return
    pendingFocus.current = true
    if (m !== monthStart(month)) onMonthChange(m)
    setFocus(date)
  }

  const onKey = (e: KeyboardEvent, date: string) => {
    const map: Record<string, string> = {
      ArrowLeft: addDays(date, -1), ArrowRight: addDays(date, 1), ArrowUp: addDays(date, -7), ArrowDown: addDays(date, 7),
      PageUp: addMonths(date, -1), PageDown: addMonths(date, 1),
    }
    let target = map[e.key]
    if (e.key === 'Home') target = addDays(date, -new Date(date + 'T00:00:00Z').getUTCDay())
    if (e.key === 'End') target = addDays(date, 6 - new Date(date + 'T00:00:00Z').getUTCDay())
    if (target) { e.preventDefault(); move(target) }
  }

  const prev = addMonths(month, -1)
  const next = addMonths(month, 1)

  return (
    <div ref={box} className="cal-box">
      <div className="cal-head">
        <h3 aria-live="polite">{formatMonth(month)}</h3>
        <div className="cal-nav">
          <button type="button" onClick={() => onMonthChange(prev)} disabled={prev < minMonth} aria-label="Previous month">←</button>
          <button type="button" onClick={() => onMonthChange(next)} disabled={next > maxMonth} aria-label="Next month">→</button>
        </div>
      </div>
      <div role="grid" aria-label={`${caption}, ${formatMonth(month)}`} className="cal-rows">
        <div role="row" className="cal-grid">
          {DOW.map((d) => <div key={d} role="columnheader" className="cal-dow">{d}</div>)}
        </div>
        {weeks.map((week, wi) => (
          <div role="row" className="cal-grid" key={wi}>
            {week.map((date, i) => {
              if (!date) return <div key={`p${wi}-${i}`} role="gridcell" className="cal-gc" aria-hidden="true"><div className="cal-cell pad" /></div>
              const v = describe(date)
              return (
                <div key={date} role="gridcell" className="cal-gc">
                  <button
                    type="button"
                    ref={(el) => { refs.current[date] = el }}
                    tabIndex={date === focus ? 0 : -1}
                    className={`cal-cell ${cellClass} ${v.className}${v.mark ? ' depart' : ''}`}
                    data-mark={v.mark}
                    aria-label={v.label}
                    aria-pressed={selected === date}
                    onClick={() => { setFocus(date); onSelect(date) }}
                    onKeyDown={(e) => onKey(e, date)}
                  >
                    {v.content}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
