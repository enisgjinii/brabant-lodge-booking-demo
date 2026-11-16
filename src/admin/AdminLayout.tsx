import { useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { gsap, MOTION_OK, useGSAP } from '../motion/gsap'
import { ResetDemoButton } from './ResetDemo'
import { isStorageAvailable, useDemoState } from '../store/store'

export function AdminLayout() {
  useDemoState() // re-render the banner when storage state changes
  const main = useRef<HTMLDivElement>(null)
  const page = useLocation().pathname.replace(/\/requests\/.+$/, '/requests')
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      gsap.from('.a-page > header, .a-page > .summary-line, .a-page .section, .a-page .toolbar, .a-page .chips, .a-page .table-wrap, .a-page .cols-2 > div, .a-page .setting-block, .a-page .tabs', { opacity: 0, y: 18, duration: 0.7, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' })
    })
    return () => mm.revert()
  }, { scope: main, dependencies: [page] })
  return (
    <div className="admin">
      <aside className="a-side">
        <Link to="/admin" className="wordmark" aria-label="Brabant Lodge dashboard"><b>Brabant Lodge</b><span>Lodge dashboard</span></Link>
        <nav aria-label="Dashboard">
          <NavLink to="/admin" end>Overview</NavLink>
          <NavLink to="/admin/requests">Requests</NavLink>
          <NavLink to="/admin/availability">Availability</NavLink>
          <NavLink to="/admin/guests">Guests</NavLink>
          <NavLink to="/admin/settings">Settings</NavLink>
        </nav>
        <p className="a-foot">Management demonstration<br />Example data only</p>
      </aside>
      <div className="a-main" ref={main}>
        <div className="a-banner" role="note">
          <span>
            <span className="tag demo">Management demo</span>{' '}
            Data is kept in this browser only. Not secured: a live version needs sign-in and server-side authorization.
          </span>
          <ResetDemoButton />
        </div>
        {!isStorageAvailable() && (
          <div className="notice error" role="alert" style={{ margin: '12px var(--gutter) 0' }}>
            This browser is blocking local storage, so changes will be lost on refresh. Allow site data for this preview to keep them.
          </div>
        )}
        <Outlet />
      </div>
    </div>
  )
}
