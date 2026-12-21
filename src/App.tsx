import { lazy, Suspense, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Preloader from './components/Preloader'
import { loadCampus } from './lib/data'
import LandingPage from './routes/LandingPage'
import DesignSystemPage from './routes/DesignSystemPage'
import ValidationPage from './routes/ValidationPage'
import AboutPage from './routes/AboutPage'

const MapPage = lazy(() => import('./routes/MapPage'))
const QrAdminPage = lazy(() => import('./routes/QrAdminPage'))

export default function App() {
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    loadCampus().then(() => {
      if (active) setReady(true)
    }).catch(error => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Could not prepare the campus guide.')
    })
    return () => { active = false }
  }, [attempt])

  return (
    <>
      {loadError ? (
        <main className="startup-error" role="alert">
          <div className="startup-error-card floating">
            <span className="eyebrow">CAMPUS GUIDE</span>
            <h1>We could not load the campus guide.</h1>
            <p>{loadError}</p>
            <button type="button" className="primary-button" onClick={() => {
              setReady(false)
              setLoadError('')
              setAttempt(value => value + 1)
            }}>Try again</button>
          </div>
        </main>
      ) : ready ? (
        <Suspense fallback={<main className="route-loading" role="status">Opening the campus guide…</main>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/admin/qr" element={<QrAdminPage />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="/validation" element={<ValidationPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      ) : null}
      <Preloader visible={!ready && !loadError} />
    </>
  )
}
