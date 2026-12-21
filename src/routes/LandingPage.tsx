import { ArrowRight, BookOpen, Building2, MapPin, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

const popularPlaces = [
  { name: 'Library', detail: 'Reading hall and study spaces', destination: 'library', icon: BookOpen, color: 'teal' },
  { name: 'Room B-204', detail: 'Seminar hall · Block B', destination: 'b-204', icon: MapPin, color: 'blue' },
  { name: 'Canteen', detail: 'Food and refreshments', destination: 'canteen', icon: Building2, color: 'orange' },
]

export default function LandingPage() {
  return (
    <main className="landing-page">
      <header className="header landing-header">
        <Link to="/" className="wordmark landing-wordmark">VPPCOE&VA</Link>
        <span className="header-title">Campus guide</span>
        <nav className="header-links" aria-label="Primary">
          <a href="#how-it-works" className="mobile-keep">How it works</a>
          <Link to="/about" className="mobile-keep">About</Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <span className="eyebrow"><MapPin size={15} aria-hidden="true" /> YOUR CAMPUS, MADE EASY</span>
          <h1>Find your way.<br /><span>Feel at home.</span></h1>
          <p>Looking for a classroom, the library, or a cup of tea? We’ll help you get there, one simple step at a time.</p>
          <Link className="landing-cta" to="/map">
            <Search size={19} aria-hidden="true" />
            Find a room or place
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <div className="landing-note"><span className="note-dot" /> No sign-up needed. Just search and go.</div>
        </div>

        <div className="campus-art" role="img" aria-label="Illustration of searching for a place and following directions">
          <div className="guide-card">
            <div className="guide-card-top"><span><MapPin size={17} aria-hidden="true" /></span><strong>YOUR CAMPUS GUIDE</strong></div>
            <div className="guide-search"><Search size={19} aria-hidden="true" /><span>Find a room or place</span></div>
            <div className="guide-result">
              <span className="guide-result-icon"><BookOpen size={19} aria-hidden="true" /></span>
              <span><strong>Library</strong><small>Destination selected</small></span>
              <span className="guide-result-check" aria-hidden="true">✓</span>
            </div>
            <div className="guide-directions">
              <span className="guide-number">1</span><strong>Follow your directions</strong>
              <ArrowRight size={17} aria-hidden="true" />
              <span className="guide-number guide-number-done">2</span><strong>Arrive at your destination</strong>
            </div>
          </div>
          <div className="guide-note"><span className="note-dot" /> Search. Follow. Arrive.</div>
        </div>
      </section>

      <section className="popular-section" aria-labelledby="popular-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">GET STARTED</span>
            <h2 id="popular-heading">Where are you headed?</h2>
          </div>
          <Link to="/map" className="text-link">See the full map <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="popular-grid">
          {popularPlaces.map(place => {
            const Icon = place.icon
            return (
              <Link className="popular-card" key={place.destination} to={`/map?dest=${place.destination}`}>
                <span className={`popular-icon ${place.color}`}><Icon size={20} aria-hidden="true" /></span>
                <span className="popular-copy"><strong>{place.name}</strong><small>{place.detail}</small></span>
                <ArrowRight className="popular-arrow" size={18} aria-hidden="true" />
              </Link>
            )
          })}
        </div>
      </section>

      <section className="how-section" id="how-it-works" aria-labelledby="how-heading">
        <div>
          <span className="eyebrow">THREE EASY STEPS</span>
          <h2 id="how-heading">Getting there is simple.</h2>
        </div>
        <ol className="steps-grid">
          <li><span>1</span><div><strong>Search for your place</strong><p>Type a room number, building, or something you’re looking for.</p></div></li>
          <li><span>2</span><div><strong>Choose where you’re starting</strong><p>Begin at the main entrance, parking, or another campus landmark.</p></div></li>
          <li><span>3</span><div><strong>Follow your directions</strong><p>See your route on the map and follow the simple instructions.</p></div></li>
        </ol>
      </section>
      <footer className="landing-footer">
        <span className="wordmark">VPPCOE&VA</span>
        <span>Here to help you find your way around campus.</span>
      </footer>
    </main>
  )
}
