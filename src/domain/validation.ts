import { MAX_GUESTS, getPackage } from './packages'
import { canRequest, getSlot } from './availability'
import { isValidISO } from './dates'
import type { AvailabilityConfig, BookingEnquiry } from './types'

export interface EnquiryDraft {
  packageId: string
  arrival: string
  guests: number
  singleRooms: number
  name: string
  email: string
  phone: string
  requests: string
  acknowledged: boolean
}

export type DraftField = keyof EnquiryDraft
export type DraftErrors = Partial<Record<DraftField, string>>

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateDraft(draft: EnquiryDraft, config: AvailabilityConfig, enquiries: BookingEnquiry[]): DraftErrors {
  const errors: DraftErrors = {}
  const pkg = getPackage(draft.packageId)

  if (!pkg) errors.packageId = 'Choose a trip to enquire about.'

  if (!draft.arrival) errors.arrival = 'Choose a preferred arrival date on the calendar.'
  else if (!isValidISO(draft.arrival)) errors.arrival = 'That date is not valid.'
  else if (pkg) {
    const slot = getSlot(pkg.kind, draft.arrival, config, enquiries, { nights: pkg.nights })
    if (!canRequest(slot.state)) errors.arrival = 'That date cannot be requested. Choose a date marked as available or limited.'
  }

  if (!Number.isInteger(draft.guests) || draft.guests < 1) errors.guests = 'Enter at least 1 guest.'
  else if (draft.guests > MAX_GUESTS) errors.guests = `Online enquiries cover up to ${MAX_GUESTS} guests. For a larger group, contact the lodge directly.`
  else if (pkg && draft.arrival && isValidISO(draft.arrival)) {
    const slot = getSlot(pkg.kind, draft.arrival, config, enquiries, { nights: pkg.nights })
    if (canRequest(slot.state) && draft.guests > slot.remaining) {
      errors.guests = `Only ${slot.remaining} example ${slot.remaining === 1 ? 'space is' : 'spaces are'} shown for that date. Reduce the group or choose another date.`
    }
  }

  if (draft.singleRooms < 0 || draft.singleRooms > draft.guests) errors.singleRooms = 'Single rooms cannot exceed the number of guests.'

  const name = draft.name.trim()
  if (!name) errors.name = 'Please enter your full name.'
  else if (name.length < 2 || !/\s/.test(name)) errors.name = 'Please enter your first and last name.'
  else if (name.length > 80) errors.name = 'That name is too long.'

  const email = draft.email.trim()
  if (!email) errors.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(email)) errors.email = 'That email address does not look right. Check for typos.'

  const phone = draft.phone.trim()
  if (phone) {
    const digits = phone.replace(/\D/g, '')
    if (!/^[+()\d][\d\s().+-]*$/.test(phone) || digits.length < 7 || digits.length > 15) {
      errors.phone = 'Use digits, spaces, + or dashes only, for example +1 867 555 0100.'
    }
  }

  if (draft.requests.length > 1000) errors.requests = 'Please keep additional requests under 1,000 characters.'
  if (!draft.acknowledged) errors.acknowledged = 'Please confirm you understand this is an enquiry, not a confirmed booking.'

  return errors
}
