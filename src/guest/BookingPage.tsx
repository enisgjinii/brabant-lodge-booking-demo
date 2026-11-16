import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Photo } from '../components/Photo'
import { TripShowcase } from './TripShowcase'
import { BookingWorkspace } from './BookingWorkspace'
import { SOURCE_NOTE } from '../domain/packages'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../motion/gsap'
import { useScrollEffects } from '../motion/useScrollEffects'

const HEADLINE = 'Your next trip north starts here.'

const STEPS = [
  { n: '1', title: 'Choose a trip', text: 'Fishing from June to August, or aurora viewing from August to September. Five packages, one clear price per person.' },
  { n: '2', title: 'Pick your dates', text: 'See example availability on a calendar, set your group size, and get an indicative total with GST.' },
  { n: '3', title: 'The lodge confirms', text: 'Your enquiry goes to Brabant Lodge. They check the dates and your final price, then reply to you.' },
]

export function BookingPage() {
  const root = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const hsView = useRef<HTMLDivElement>(null)
  const hsTrack = useRef<HTMLDivElement>(null)
  const [preselect, setPreselect] = useState<{ packageId: string; nonce: number } | null>(null)

  useScrollEffects(root)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } })
      intro
        .from('.hero .bg', { scale: 1.22, duration: 2.2, ease: 'power3.out' }, 0)
        .from('.hero .eyebrow', { y: 20, opacity: 0, duration: 0.9 }, 0.25)
        .from('.hero h1 .wi', { yPercent: 115, duration: 1.1, stagger: 0.09 }, 0.35)
        .from('.hero .lede', { y: 24, opacity: 0, duration: 1 }, 0.85)
        .from('.hero-actions > *', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1 }, 1.0)
        .from('.g-header', { yPercent: -100, opacity: 0, duration: 0.9 }, 0.6)

      // Scrolling out of the hero: photo drifts and settles, text lifts away.
      gsap.timeline({ scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero .bg', { scale: 1.1, yPercent: 12, ease: 'none' }, 0)
        .to('.hero-in', { yPercent: -14, opacity: 0, ease: 'none' }, 0)

      // Section headings: each word rises as the heading enters.
      gsap.utils.toArray<HTMLElement>('.sec-head h2').forEach((h) => {
        gsap.from(h, { y: 36, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } })
      })

      // "How it works": the three numerals count up into place one after another.
      gsap.from('.how > div', { y: 40, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: '.how', start: 'top 85%', once: true } })
      ScrollTrigger.refresh()
    })

    // Tablet and up: the lodge gallery pins in place and scrolls sideways as you scroll down.
    // Anywhere else it is a native swipeable, snapping strip.
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const sec = document.getElementById('lodge')
      const view = hsView.current
      const track = hsTrack.current
      if (!sec || !view || !track) return
      const dist = () => track.scrollWidth - view.clientWidth + parseFloat(getComputedStyle(view).paddingLeft) * 2
      if (dist() <= 0) return
      sec.classList.add('is-pinned')
      view.classList.add('pinned')
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true } })
      return () => { sec.classList.remove('is-pinned'); view.classList.remove('pinned') }
    })
    return () => mm.revert()
  }, { scope: root })

  const enquire = useCallback((packageId: string) => {
    setPreselect({ packageId, nonce: Date.now() })
    requestAnimationFrame(() => document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }, [])

  return (
    <div ref={root}>
      <header className="g-header">
        <div className="wrap">
          <Link to="/booking" className="wordmark" aria-label="Brabant Lodge — booking enquiry"><b>Brabant Lodge</b><span>Sportfishing</span></Link>
          <nav className="g-nav" aria-label="Page sections">
            <a href="#trips" className="hide-sm">Trips</a>
            <a href="#lodge" className="hide-sm">The lodge</a>
            <a href="#enquire" className="cta">Enquire</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero" ref={hero} aria-labelledby="hero-title">
          <Photo src="hero-dock.jpg" alt="Fishing boats moored at the lodge dock on calm water at evening" className="bg" loading="eager" />
          <div className="hero-in">
            <p className="eyebrow">Fishing and aurora trips · Northwest Territories</p>
            <h1 id="hero-title" aria-label={HEADLINE}>
              {HEADLINE.split(' ').map((w, i) => <span key={i} aria-hidden="true"><span className="w"><span className="wi">{w}</span></span>{' '}</span>)}
            </h1>
            <p className="lede">Trophy fishing from June to August. Aurora viewing from August to September. Every trip flies out of Yellowknife.</p>
            <div className="hero-actions">
              <a className="btn ivory" href="#trips">Explore trips</a>
              <a className="link-arrow" href="#enquire">Plan your dates</a>
            </div>
          </div>
          <span className="scroll-cue" aria-hidden="true" />
          <span className="credit">Photo: Brabant Lodge</span>
        </section>

        <section id="trips" className="block gray" aria-labelledby="trips-title">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow" data-reveal>Trips</p>
              <h2 id="trips-title">Two seasons. Five trips.</h2>
              <p data-reveal>Prices are per person, in US dollars, based on double occupancy.</p>
            </div>
            <TripShowcase onEnquire={enquire} />
            <p className="muted small" style={{ marginTop: 22, textAlign: 'center' }}>{SOURCE_NOTE}</p>
          </div>
        </section>

        <section className="block" aria-labelledby="how-title">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">How it works</p>
              <h2 id="how-title">A request, not a leap of faith.</h2>
            </div>
            <div className="how">
              {STEPS.map((s) => (
                <div key={s.n}><div className="n" aria-hidden="true">{s.n}</div><h3>{s.title}</h3><p>{s.text}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="lodge" className="block dark" aria-labelledby="lodge-title">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">The lodge</p>
              <h2 id="lodge-title">Log cabins. A main lodge. The river.</h2>
              <p>Duplex log cabins with queen beds, private bathrooms, wood stoves and daily housekeeping. Meals together in the main lodge.</p>
            </div>
            <div className="hs-viewport" ref={hsView} tabIndex={0} role="region" aria-label="Lodge photographs, swipe or scroll sideways">
              <div className="hs-track" ref={hsTrack}>
                <figure><Photo src="lodge-shore.jpg" alt="The lodge on the shoreline with a fishing boat in the foreground" /><figcaption>The lodge, from the water</figcaption></figure>
                <figure><Photo src="cabin-forest.jpg" alt="A log cabin in the forest among wildflowers at sunrise" /><figcaption>Log cabins in the forest</figcaption></figure>
                <figure><Photo src="cabin-interior.jpg" alt="Inside a log cabin with wood stove and beds" /><figcaption>Inside a cabin</figcaption></figure>
                <figure><Photo src="aurora-reflection.jpg" alt="Green aurora reflected in the water at night" /><figcaption>Aurora season, August to September</figcaption></figure>
              </div>
            </div>
          </div>
        </section>

        <div className="workspace-wrap">
          <section id="enquire" className="block" aria-labelledby="enquire-title">
            <div className="wrap">
              <div className="sec-head">
                <p className="eyebrow">Booking enquiry</p>
                <h2 id="enquire-title">Choose your trip and dates.</h2>
                <p>This is a request, not an instant booking. Brabant Lodge checks the dates, confirms your final price and replies to you.</p>
              </div>
              <BookingWorkspace preselect={preselect} />
            </div>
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
