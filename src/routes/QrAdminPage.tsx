import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Download, QrCode } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { loadCampus } from '../lib/data'
import { createQrLocationUrl, getVerifiedQrLocations } from '../lib/qrLocations'
import type { CampusData } from '../lib/types'

export default function QrAdminPage() {
  const [data, setData] = useState<CampusData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [locationId, setLocationId] = useState('')
  const [downloadMessage, setDownloadMessage] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let active = true
    loadCampus().then(loaded => {
      if (active) setData(loaded)
    }).catch(error => {
      if (active) setLoadError(error instanceof Error ? error.message : 'Could not load campus data.')
    })
    return () => { active = false }
  }, [attempt])

  const locations = useMemo(() => data ? getVerifiedQrLocations(data) : [], [data])
  const selectedLocation = locations.find(location => location.id === locationId) ?? locations[0]
  let url = ''
  let urlError = ''
  if (data && selectedLocation) {
    try {
      url = createQrLocationUrl(data, selectedLocation.id, window.location.origin)
    } catch (error) {
      urlError = error instanceof Error ? error.message : 'Could not validate this location URL.'
    }
  }

  function downloadQr() {
    try {
      if (!url || !selectedLocation) throw new Error(urlError || 'Select a verified location first.')
      const canvas = canvasRef.current
      if (!canvas) throw new Error('The QR preview is not ready yet.')
      const anchor = document.createElement('a')
      const safeName = selectedLocation.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      anchor.href = canvas.toDataURL('image/png')
      anchor.download = `${safeName || 'campus-location'}-qr.png`
      anchor.click()
      setDownloadMessage('QR code downloaded as a PNG image.')
    } catch (error) {
      setDownloadMessage(error instanceof Error ? error.message : 'Could not download the QR code.')
    }
  }

  return (
    <main className="qr-admin-page">
      <header className="header">
        <Link to="/map" className="wordmark map-wordmark"><ArrowLeft size={17} aria-hidden="true" /> VPPCOE&amp;VA</Link>
        <span className="header-title">QR code generator</span>
        <nav className="header-links" aria-label="Primary"><Link to="/about" className="mobile-keep">About</Link></nav>
      </header>
      <section className="qr-admin-content">
        <span className="eyebrow"><QrCode size={16} aria-hidden="true" /> CAMPUS SIGNAGE</span>
        <h1>Verified location QR codes</h1>
        <p className="qr-admin-intro">Create a scannable map link for a campus entrance or important location after its position has been confirmed.</p>

        <div className="qr-admin-notice" role="note">
          The current campus map is prototype data. Only locations explicitly approved in the campus data registry can generate a QR code. This tool is not protected by administrator sign-in; do not treat it as a secure admin system.
        </div>

        {loadError ? (
          <div className="qr-admin-empty" role="alert">
            <p>{loadError}</p>
            <button type="button" className="primary-button" onClick={() => { setData(null); setLoadError(''); setAttempt(value => value + 1) }}>Retry loading</button>
          </div>
        ) : !data ? (
          <div className="qr-admin-empty" role="status">Loading verified campus locations…</div>
        ) : locations.length === 0 ? (
          <div className="qr-admin-empty">
            <strong>No verified locations are available yet.</strong>
            <p>Ask campus staff to confirm an entrance or important location and its navigation point before adding it to the verified QR registry. Prototype locations are not eligible.</p>
          </div>
        ) : (
          <div className="qr-admin-card">
            <div className="qr-admin-form">
              <label htmlFor="qr-location-select">Verified campus location</label>
              <select id="qr-location-select" value={selectedLocation?.id ?? ''} onChange={event => {
                setLocationId(event.target.value)
                setDownloadMessage('')
              }}>
                {locations.map(location => <option key={location.id} value={location.id}>{location.label}</option>)}
              </select>
              {urlError && <p className="qr-admin-error" role="alert">{urlError}</p>}
              <label htmlFor="qr-location-url">QR destination URL</label>
              <input id="qr-location-url" className="location-link-input" readOnly value={url} onFocus={event => event.currentTarget.select()} />
              <button type="button" className="primary-button qr-download-button" onClick={downloadQr} disabled={!url}>
                <Download size={17} aria-hidden="true" /> Download QR code
              </button>
              <p className="qr-admin-feedback" aria-live="polite">{downloadMessage}</p>
            </div>
            {url && selectedLocation && (
              <div className="qr-preview">
                <QRCodeCanvas
                  ref={canvasRef}
                  value={url}
                  size={512}
                  level="M"
                  marginSize={4}
                  title={`QR code for ${selectedLocation.label}`}
                  aria-label={`QR code linking to ${selectedLocation.label} on the campus map`}
                />
                <span>Preview for {selectedLocation.label}</span>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
