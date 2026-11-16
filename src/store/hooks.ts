import { useMemo } from 'react'
import { getSlot } from '../domain/availability'
import { useDemoState } from './store'
import type { DaySlot, TripKind } from '../domain/types'

/** Convenience: resolve a slot against the live demo data. */
export function useSlotResolver() {
  const { availability, enquiries } = useDemoState()
  return useMemo(
    () => (kind: TripKind, date: string, nights = 0): DaySlot => getSlot(kind, date, availability, enquiries, { nights }),
    [availability, enquiries],
  )
}
