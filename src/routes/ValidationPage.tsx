import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadCampus } from '../lib/data'
import { sanityChecks } from '../lib/pathfinding'

export default function ValidationPage() {
  const [checks, setChecks] = useState<ReturnType<typeof sanityChecks> | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadCampus()
      .then(data => setChecks(sanityChecks(data)))
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Campus checks could not run'))
  }, [])

  return (
    <main className="app-shell">
      <header className="header">
        <Link className="wordmark" to="/" style={{ color: 'inherit', textDecoration: 'none' }}>VPPCOE&VA</Link>
        <span className="header-title">— Presentation Validation</span>
        <nav className="header-links">        <Link to="/">Home</Link><Link to="/map">Map</Link><Link to="/about">About</Link></nav>
      </header>
      <div className="page-content" style={{ maxWidth: 1180, margin: '0 auto', padding: '56px 32px 80px' }}>
        <p style={{ color: 'var(--brand-orange)', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Internal heuristic review</p>
        <h1 style={{ fontFamily: 'Manrope', fontSize: 40, marginTop: 8 }}>Find B-204 from Main Gate</h1>
        <p>No external testers are recorded in this prototype. This is a design-team review, not user-testing evidence.</p>
        <div style={{ overflowX: 'auto', marginTop: 32 }}>
          <table className="mapping-table">
            <thead><tr><th>Tester initials</th><th>Date</th><th>Time</th><th>Assistance needed</th><th>Confusion notes</th><th>Satisfaction 1–5</th></tr></thead>
            <tbody><tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--grey-1)', padding: 32 }}>No tester sessions recorded</td></tr></tbody>
          </table>
        </div>
        <section style={{ marginTop: 48 }}>
          <h2 style={{ fontFamily: 'Manrope' }}>Navigation checks</h2>
          {error && <p role="alert">{error}</p>}
          {!checks && !error && <p aria-live="polite">Checking campus data and routes…</p>}
          {checks && <ul className="validation-checks">
            {checks.map(([name, passed]) => <li key={name}><span className={passed ? 'check-pass' : 'check-fail'}>{passed ? 'PASS' : 'FAIL'}</span>{name}</li>)}
          </ul>}
          <p>Review focus: visible route progress, sign-label clarity, step-free route availability, mobile panel reachability, and keyboard search. No in-person tester results are recorded.</p>
          <h2 style={{ fontFamily: 'Manrope', marginTop: 32 }}>Changes made</h2>
          <p>Document changes after each in-person or recorded review. Do not add unobserved results.</p>
        </section>
      </div>
    </main>
  )
}
