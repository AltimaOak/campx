import { Accessibility, ArrowUpDown, BookOpen, Building2, DoorOpen, FlaskConical, ParkingSquare, Theater } from 'lucide-react'
import { Link } from 'react-router-dom'
import SignPlate from '../components/SignPlate'

const colours = [
  ['Brand Orange', '#F28C28', 'Primary CTA, gateway, route start'],
  ['Library / Lift Teal', '#2EC4B6', 'Library, lift and accessible routes'],
  ['Lab Block Blue', '#4A90E2', 'Labs and room directories'],
  ['Auditorium Pink-Red', '#E85D75', 'Auditorium category'],
  ['Parking Purple', '#9B7EDE', 'Parking destinations'],
  ['Ink', '#111827', 'Text and high-contrast route outline'],
]

export default function DesignSystemPage() {
  return (
    <main className="app-shell">
      <header className="header">
        <Link className="wordmark" to="/" style={{ color: 'inherit', textDecoration: 'none' }}>VPPCOE&VA</Link>
        <span className="header-title">— Design System</span>
        <nav className="header-links"><Link to="/">Wayfinding</Link><Link to="/validation">Validation</Link><Link to="/about">About</Link></nav>
      </header>
      <div className="page-content">
        <div className="guideline-layout">
          <nav className="guideline-nav" aria-label="Design system sections">
            <a href="#colours">Colours</a><a href="#type">Typography</a><a href="#icons">Icons</a><a href="#signs">Sign family</a><a href="#mapping">Digital mapping</a>
          </nav>
          <article>
            <section id="colours" className="guideline-section">
              <h1 style={{ marginTop: 0, fontSize: 40 }}>Campus wayfinding system</h1>
              <p style={{ maxWidth: 620, lineHeight: 1.7 }}>The physical sign system and digital guide share one colour, icon, and plate language.</p>
              <div className="swatches" style={{ marginTop: 24 }}>
                {colours.map(([name, colour, use]) => (
                  <div className="swatch" key={name}>
                    <div className="swatch-color" style={{ background: colour }} />
                    <div className="swatch-copy"><strong>{name}</strong><div style={{ fontSize: 12, marginTop: 4 }}>{colour}</div><div style={{ fontSize: 12, marginTop: 8 }}>{use}</div></div>
                  </div>
                ))}
              </div>
            </section>
            <section id="type" className="guideline-section">
              <h2>Typography</h2>
              <p style={{ fontSize: 40, fontFamily: 'Manrope', fontWeight: 800, marginBottom: 8 }}>Main Gate</p>
              <p style={{ fontSize: 28, fontFamily: 'Manrope', fontWeight: 800 }}>ROOM B-204</p>
              <p style={{ fontSize: 16 }}>Inter 16px · Instructions and body copy</p>
              <p style={{ fontSize: 12, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Manrope 12px · Sign labels</p>
            </section>
            <section id="icons" className="guideline-section">
              <h2>Icon language</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <SignPlate label="Library" color="#2EC4B6" icon={BookOpen} /><SignPlate label="Lab" color="#4A90E2" icon={FlaskConical} />
                <SignPlate label="Admin" color="#F28C28" icon={Building2} /><SignPlate label="Auditorium" color="#E85D75" icon={Theater} />
                <SignPlate label="Parking" color="#9B7EDE" icon={ParkingSquare} /><SignPlate label="Lift" color="#2EC4B6" icon={ArrowUpDown} />
                <SignPlate label="Gate" color="#F28C28" icon={DoorOpen} /><SignPlate label="Accessible" color="#2EC4B6" icon={Accessibility} />
              </div>
            </section>
            <section id="signs" className="guideline-section">
              <h2>Sign family</h2>
              {[
                ['Gateway', 'Main Gate', '#F28C28', DoorOpen],
                ['Directional', 'Turn right · Library', '#2EC4B6', ArrowUpDown],
                ['Building ID', 'Lab Block', '#4A90E2', FlaskConical],
                ['Floor Directory', 'Second Floor · B-201 to B-204', '#4A90E2', Building2],
                ['Room ID', 'B-204 · Seminar Hall', '#4A90E2', Building2],
                ['Emergency', 'Assembly Point', '#E85D75', Accessibility],
                ['Accessible Route', 'Lift · Step-free route', '#2EC4B6', Accessibility],
              ].map(([type, label, colour, icon]) => (
                <div key={String(type)} style={{ display: 'grid', gridTemplateColumns: '180px 1fr', alignItems: 'center', minHeight: 64, borderBottom: '1px solid var(--grey-2)' }}>
                  <strong>{String(type)}</strong><SignPlate label={String(label)} color={String(colour)} icon={icon as typeof DoorOpen} arrow />
                </div>
              ))}
            </section>
            <section id="mapping" className="guideline-section">
              <h2>Physical sign → Digital equivalent</h2>
              <table className="mapping-table">
                <thead><tr><th>Physical</th><th>Digital equivalent</th><th>Behaviour</th></tr></thead>
                <tbody>
                  <tr><td>Orange gateway plate</td><td>Start pin and route CTA</td><td>Confirms Main Gate location</td></tr>
                  <tr><td>Teal Library board</td><td>Library search tag and route sign</td><td>Links to Library entrance</td></tr>
                  <tr><td>Blue room signs</td><td>B-204 route panel</td><td>Shows step, distance and floor</td></tr>
                  <tr><td>QR at entrance</td><td>Deep-link campus state</td><td>Opens at Main Gate</td></tr>
                  <tr><td>Tactile plate</td><td>Keyboard search and focus states</td><td>Supports accessible use</td></tr>
                </tbody>
              </table>
              <p style={{ marginTop: 20, color: 'var(--grey-1)' }}>High-contrast signage and tactile plates should remain the production reference for finishes, Braille placement, and mounting height.</p>
            </section>
          </article>
        </div>
      </div>
    </main>
  )
}
