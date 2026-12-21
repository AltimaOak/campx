import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <main className="app-shell">
      <header className="header">
        <Link className="wordmark" to="/" style={{ color: 'inherit', textDecoration: 'none' }}>VPPCOE&VA</Link>
        <span className="header-title">Campus guide</span>
        <nav className="header-links" aria-label="Primary">
          <Link to="/">Home</Link>
          <Link to="/map">Map</Link>
        </nav>
      </header>
      <div className="page-content" style={{ maxWidth: 960, margin: '0 auto', padding: '56px 32px 80px' }}>
        <p style={{ color: 'var(--brand-orange)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>About this guide</p>
        <h1 style={{ fontFamily: 'Manrope', fontSize: 40 }}>A simpler way to find your way around campus.</h1>
        <p>Search for a listed room, building, or campus facility to see its mapped location and available directions. Select a building on the map to browse the rooms and facilities recorded for it.</p>
        <section style={{ marginTop: 40 }}>
          <h2 style={{ fontFamily: 'Manrope' }}>Prototype data notice</h2>
          <p>The current campus map is prototype data and has not been verified by a campus survey. Please confirm directions with campus staff until locations and walkways are checked.</p>
          <p>Some listed rooms do not yet have mapped navigation points. These are identified as not mapped and cannot be routed to.</p>
        </section>
        <section style={{ marginTop: 32 }}>
          <h2 style={{ fontFamily: 'Manrope' }}>What the college still needs to provide</h2>
          <ul style={{ lineHeight: 1.8 }}>
            <li>Verified building and room coordinates, floorplans, and available floors.</li>
            <li>Department and office details for each building.</li>
            <li>Surveyed walkway distances, closures, ramps, lifts, and step-free paths.</li>
            <li>Approved physical QR signage locations and destination URLs.</li>
          </ul>
        </section>
      </div>
    </main>
  )
}
