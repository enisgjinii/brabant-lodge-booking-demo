import { Photo } from '../components/Photo'
import { KIND_DETAILS, SEASONS, packagesOfKind } from '../domain/packages'
import { usd } from '../domain/pricing'
import type { TripKind } from '../domain/types'

const PHOTOS: Record<TripKind, { src: string; alt: string }> = {
  fishing: { src: 'pike.jpg', alt: 'An angler holding a large northern pike in a boat on open water' },
  aurora: { src: 'aurora-lodge.jpg', alt: 'Green aurora over the trees and lodge lights on the shore at night' },
}

export function TripShowcase({ onEnquire }: { onEnquire: (packageId: string) => void }) {
  return (
    <div className="trips">
      {(['fishing', 'aurora'] as const).map((kind) => {
        const d = KIND_DETAILS[kind]
        const s = SEASONS[kind]
        return (
          <article key={kind} className={`trip ${kind}`} aria-labelledby={`trip-${kind}`}>
            <figure>
              <Photo src={PHOTOS[kind].src} alt={PHOTOS[kind].alt} />
              <figcaption>{s.months}</figcaption>
            </figure>
            <div className="trip-body">
              <div>
                <h3 id={`trip-${kind}`}>{d.title}</h3>
                <p className="tagline">{d.tagline}</p>
              </div>
              <ul className="pkg-list" aria-label={`${d.title} packages`}>
                {packagesOfKind(kind).map((p) => (
                  <li key={p.id} className="pkg-row">
                    <div>
                      <h4>{p.name}</h4>
                      <p className="meta">{p.nights} nights · {p.summary}</p>
                    </div>
                    <div className="price">{usd(p.priceUsd)}<small>USD per person</small></div>
                    <button type="button" className="btn small" onClick={() => onEnquire(p.id)} aria-label={`Enquire about the ${p.name} trip`}>Enquire</button>
                  </li>
                ))}
              </ul>
              <div>
                <p className="eyebrow" style={{ marginBottom: 8 }}>Included</p>
                <ul className="incl">{d.inclusions.map((i) => <li key={i}>{i}</li>)}</ul>
                <p className="excl" style={{ marginTop: 10 }}>Not included: {d.exclusions.join(', ').toLowerCase()}.</p>
              </div>
              <details>
                <summary>Published terms</summary>
                <ul>{d.terms.map((t) => <li key={t}>{t}</li>)}<li>All rates are subject to 5% GST.</li></ul>
              </details>
            </div>
          </article>
        )
      })}
    </div>
  )
}
