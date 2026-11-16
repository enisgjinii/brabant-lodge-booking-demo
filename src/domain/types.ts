export type TripKind = 'fishing' | 'aurora'

export type Deposit =
  | { type: 'fixed'; amountUsd: number }
  | { type: 'percent'; percent: number }

export interface TripPackage {
  id: string
  kind: TripKind
  name: string
  nights: number
  /** USD per person, based on double occupancy, as published on brabantlodge.com. */
  priceUsd: number
  /** Published single-occupancy surcharge, percent of the per-person price. */
  singleSurchargePercent: number
  deposit: Deposit
  summary: string
}

export interface Season {
  kind: TripKind
  label: string
  months: string
  /** Example operating window used for demo availability (arrival → departure must fit). */
  start: string
  end: string
}

export const ENQUIRY_STATUSES = ['New', 'Reviewing', 'Offered', 'Confirmed', 'Declined'] as const
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]

export interface GuestContact {
  name: string
  email: string
  phone: string
}

export interface AdminNote {
  id: string
  at: string
  text: string
}

export interface ActivityEntry {
  at: string
  text: string
}

export interface PriceEstimate {
  packageId: string
  guests: number
  singleRooms: number
  pricePerPerson: number
  base: number
  singleSurcharge: number
  subtotal: number
  gst: number
  total: number
  depositLabel: string
  qualifications: string[]
}

export type EnquirySource = 'guest-demo' | 'example' | 'csv-import'

export interface BookingEnquiry {
  id: string
  reference: string
  source: EnquirySource
  createdAt: string
  updatedAt: string
  status: EnquiryStatus
  packageId: string
  arrival: string
  guests: number
  singleRooms: number
  contact: GuestContact
  requests: string
  /** Total at the time of the enquiry, in USD including 5% GST — indicative only. */
  indicativeTotal: number
  notes: AdminNote[]
  activity: ActivityEntry[]
}

export interface DateOverride {
  capacity?: number
  /** Spaces already reserved outside this tool (e.g. in the spreadsheet). Example data. */
  alreadyReserved?: number
  blocked?: boolean
  note?: string
}

export interface AvailabilityConfig {
  /** Placeholder capacities per departure — to be set by the lodge. */
  defaults: Record<TripKind, number>
  overrides: Record<string, DateOverride>
}

export type DateState = 'open' | 'limited' | 'full' | 'unavailable' | 'outside'

export interface DaySlot {
  kind: TripKind
  date: string
  state: DateState
  capacity: number
  alreadyReserved: number
  /** Guests on Offered / Confirmed requests. */
  requestHeld: number
  /** Guests on New / Reviewing requests — shown to Peter, not held. */
  requestPending: number
  remaining: number
  note?: string
}
