import { NavLink } from 'react-router-dom'

/** Demo-only chrome: lets the presenter move between the guest and lodge views. Not part of the product. */
export function PreviewBar() {
  return (
    <div className="preview-bar" role="region" aria-label="Preview controls">
      <div className="wrap">
        <span><b>Layout preview</b> · demonstration data only — not live availability</span>
        <nav aria-label="Switch view">
          <NavLink to="/booking">Guest booking page</NavLink>
          <NavLink to="/admin">Lodge dashboard</NavLink>
        </nav>
      </div>
    </div>
  )
}
