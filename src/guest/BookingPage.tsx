import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Photo } from '../components/Photo'
import { TripShowcase } from './TripShowcase'
import { BookingWorkspace } from './BookingWorkspace'
import { SOURCE_NOTE } from '../domain/packages'

export function BookingPage() {
  const [preselect, setPreselect] = useState<{ packageId: string; nonce: number } | null>(null)

  const enquire = useCallback((packageId: string) => {
    setPreselect({ packageId, nonce: Date.now() })
    requestAnimationFrame(() => document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [])

  return (
    <div>
      <header className="g-header">
        <div className="wrap">
          <Link to="/booking" className="wordmark" aria-label="Brabant Lodge — booking enquiry"><b>Brabant Lodge</b><span>Sportfishing · Northwest Territories</span></Link>
          <nav className="g-nav" aria-label="Page sections">
            <a href="#trips">Trips</a>
            <a href="#lodge" className="hide-sm">The lodge</a>
            <a href="#enquire">Plan your dates</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <Photo src="hero-dock.jpg" alt="Fishing boats moored at the lodge dock on calm water at evening" className="bg" loading="eager" />
          <div className="wrap">
            <p className="eyebrow">Fishing and aurora trips · Northwest Territories</p>
            <h1 id="hero-title">Your next trip north starts here.</h1>
            <p className="lede">Trophy fishing from June to August, aurora viewing from August to September. Every trip flies out of Yellowknife. Tell us the dates and group you have in mind and the lodge will come back to you.</p>
            <a className="btn ivory" href="#trips">Explore trips</a>
          </div>
          <span className="credit">Photo: Brabant Lodge</span>
        </section>

        <section id="trips" className="block wrap" aria-labelledby="trips-title">
          <div className="sec-head">
            <p className="eyebrow">Trips</p>
            <h2 id="trips-title">Two seasons, five trips.</h2>
            <p>Fishing and aurora trips run in different seasons and suit different groups. Prices are per person, in US dollars, based on double occupancy.</p>
          </div>
          <TripShowcase onEnquire={enquire} />
          <p className="muted small" style={{ marginTop: 18 }}>{SOURCE_NOTE}</p>
        </section>

        <section id="lodge" className="block wrap" style={{ paddingTop: 0 }} aria-labelledby="lodge-title">
          <div className="sec-head" style={{ marginBottom: 20 }}>
            <p className="eyebrow">The lodge</p>
            <h2 id="lodge-title">Log cabins, a main lodge, and the river.</h2>
            <p>Duplex log cabins with queen beds, private bathrooms, wood stoves and daily housekeeping. Meals are taken together in the main lodge.</p>
          </div>
          <div className="photo-band">
            <figure><Photo src="lodge-shore.jpg" alt="The lodge on the shoreline with a fishing boat in the foreground" /></figure>
            <figure><Photo src="cabin-forest.jpg" alt="A log cabin in the forest among wildflowers at sunrise" /></figure>
            <figure><Photo src="cabin-interior.jpg" alt="Inside a log cabin with wood stove and beds" /></figure>
          </div>
        </section>

        <div className="workspace-wrap">
          <section id="enquire" className="block wrap" aria-labelledby="enquire-title">
            <div className="sec-head">
              <p className="eyebrow">Booking enquiry</p>
              <h2 id="enquire-title">Choose your trip and dates.</h2>
              <p>This is a request, not an instant booking. Brabant Lodge checks the dates, confirms your final price and replies to you.</p>
            </div>
            <BookingWorkspace preselect={preselect} />
          </section>
        </div>
      </main>

      <footer className="g-footer">
        <div className="wrap cols">
          <div>
            <h4>Brabant Lodge LTD.</h4>
            <p>Brabant Lodge Sportfishing, Hay River, NT X0E 1G3</p>
            <p><a href="mailto:info@BrabantLodge.com">info@BrabantLodge.com</a> · <a href="tel:+18674469881">867-446-9881</a></p>
          </div>
          <div>
            <h4>About this preview</h4>
            <p>A layout preview built for Brabant Lodge. Dates, spaces and guest records are demonstration data. No emails are sent and no payments are taken.</p>
          </div>
          <div>
            <h4>Photographs</h4>
            <p>Photographs are from brabantlodge.com, shown here only for this private preview.</p>
            <p><a href="https://brabantlodge.com/" target="_blank" rel="noreferrer">brabantlodge.com</a></p>
          </div>
        </div>
      </footer>
    </div>
  )
}
