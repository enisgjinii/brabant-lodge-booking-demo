import type { EnquiryStatus } from '../domain/types'
export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <span className={`badge ${status}`}>{status}</span>
}
