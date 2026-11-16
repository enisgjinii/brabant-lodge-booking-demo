import { CalendarGrid, type DayView } from '../components/CalendarGrid'
import { addDays, formatLong, formatMonthName, monthStart } from '../domain/dates'
import { STATE_LABEL, canRequest } from '../domain/availability'
import { SEASONS } from '../domain/packages'
import type { DaySlot, TripPackage } from '../domain/types'

interface Props {
  pkg: TripPackage
  month: string
  onMonthChange: (m: string) => void
  arrival: string
  onSelect: (date: string) => void
  resolve: (date: string, nights: number) => DaySlot
  error?: string
}

function shortText(slot: DaySlot): string {
  switch (slot.state) {
    case 'open': return `${slot.remaining} spaces`
    case 'limited': return `${slot.remaining} left`
    case 'full': return 'Full'
    case 'unavailable': return 'Closed'
    default: return ''
  }
}

export function DatePicker({ pkg, month, onMonthChange, arrival, onSelect, resolve, error }: Props) {
  const season = SEASONS[pkg.kind]
  const departure = arrival ? addDays(arrival, pkg.nights) : ''

  const describe = (date: string): DayView => {
    const slot = resolve(date, pkg.nights)
    const inStay = arrival && date > arrival && date < departure
    const cls = [slot.state, date === arrival ? 'selected' : '', inStay ? 'in-stay' : ''].filter(Boolean).join(' ')
    const spaces = canRequest(slot.state) ? `: ${slot.remaining} example ${slot.remaining === 1 ? 'space' : 'spaces'}` : ''
    const extra = slot.state === 'outside' ? ` (${season.months.toLowerCase()} season only, trip must end by ${formatLong(season.end)})` : ''
    return {
      className: cls,
      label: `${formatLong(date)}. ${STATE_LABEL[slot.state]}${spaces}${extra}.${date === arrival ? ' Selected arrival date.' : ''}${date === departure ? ' Departure day for the selected arrival.' : ''}`,
      content: (<><span className="d">{Number(date.slice(8))}</span><span className="s">{slot.state === 'open' ? <>{slot.remaining}<span className="w"> spaces</span></> : shortText(slot)}</span></>),
      mark: date === departure ? 'Fly out' : undefined,
    }
  }

  const slot = arrival ? resolve(arrival, pkg.nights) : undefined

  return (
    <div className="cal-wrap">
      <p className="demo-flag"><span className="tag demo">Demo</span> Example availability for the 2027 season, not confirmed live availability.</p>
      <CalendarGrid
        month={month}
        onMonthChange={onMonthChange}
        minMonth={monthStart(season.start)}
        maxMonth={monthStart(season.end)}
        selected={arrival || undefined}
        describe={describe}
        onSelect={(d) => { if (canRequest(resolve(d, pkg.nights).state)) onSelect(d) }}
        caption={`Arrival dates for the ${pkg.name} trip`}
      />
      <div className="legend" aria-label="Calendar key">
        <span><i className="open" /> Example availability</span>
        <span><i className="limited" /> Limited spaces</span>
        <span><i className="full" /> Fully booked</span>
        <span><i className="unavailable" /> Date unavailable</span>
        <span><i className="outside" /> Outside the trip season</span>
      </div>
      <div className={`picked${arrival ? '' : ' empty'}`} aria-live="polite">
        {arrival && slot
          ? <>Arrive <b>{formatLong(arrival)}</b>, fly out <b>{formatLong(departure)}</b> ({pkg.nights} nights). {STATE_LABEL[slot.state]}: {slot.remaining} example {slot.remaining === 1 ? 'space' : 'spaces'} on this date.</>
          : <>Choose an arrival date in {formatMonthName(month)} or use the arrows for other months. The {pkg.nights}-night stay is shown on the calendar.</>}
      </div>
      {error && <p className="field"><span className="error" id="arrival-error">{error}</span></p>}
    </div>
  )
}
