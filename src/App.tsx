import { useEffect } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { PreviewBar } from './components/PreviewBar'
import { BookingPage } from './guest/BookingPage'
import { AdminLayout } from './admin/AdminLayout'
import { Overview } from './admin/Overview'
import { Requests } from './admin/Requests'
import { AvailabilityManager } from './admin/AvailabilityManager'
import { Guests } from './admin/Guests'
import { Settings } from './admin/Settings'

function NotFound() {
  return (
    <main className="wrap" style={{ padding: '96px var(--gutter)' }}>
      <p className="eyebrow">Page not found</p>
      <h1 style={{ fontSize: 44, margin: '12px 0 16px' }}>That page is not part of this preview.</h1>
      <p className="muted" style={{ marginBottom: 24 }}>The preview has two areas: the guest booking page and the lodge dashboard.</p>
      <div className="btn-row">
        <Link className="btn" to="/booking">Guest booking page</Link>
        <Link className="btn secondary" to="/admin">Lodge dashboard</Link>
      </div>
    </main>
  )
}

export function App() {
  const { pathname } = useLocation()
  // Start each page at the top, but keep the scroll position when only the request drawer changes.
  const pageKey = pathname.replace(/\/requests\/.+$/, '/requests')
  useEffect(() => { window.scrollTo(0, 0) }, [pageKey])
  return (
    <>
      <PreviewBar />
      <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Navigate to="/booking" replace />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Overview />} />
          <Route path="requests" element={<Requests />} />
          <Route path="requests/:id" element={<Requests />} />
          <Route path="availability" element={<AvailabilityManager />} />
          <Route path="guests" element={<Guests />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </ErrorBoundary>
    </>
  )
}
