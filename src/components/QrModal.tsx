import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { Copy, QrCode, X } from 'lucide-react'

interface Props {
  open: boolean
  startNodeId: string
  locationName: string
  onClose: () => void
}

export default function QrModal({ open, startNodeId, locationName, onClose }: Props) {
  const [copyMessage, setCopyMessage] = useState('')
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButtonRef.current?.focus()
    return () => previousFocus?.focus()
  }, [open])

  if (!open) return null

  const startUrl = `${window.location.origin}/map?start=${encodeURIComponent(startNodeId)}`

  async function copyLink() {
    if (!navigator.clipboard) {
      setCopyMessage('Copy is unavailable here. Select the link above to copy it.')
      return
    }
    try {
      await navigator.clipboard.writeText(startUrl)
      setCopyMessage('Location link copied.')
    } catch (error) {
      setCopyMessage(error instanceof Error ? `Could not copy the link: ${error.message}` : 'Could not copy the location link.')
    }
  }

  return (
    <div className="qr-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section
        className="qr-modal floating"
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-link-title"
        onKeyDown={event => {
          if (event.key === 'Escape') onClose()
          if (event.key !== 'Tab') return
          const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ))
          const first = focusable[0]
          const last = focusable.at(-1)
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last?.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first?.focus()
          }
        }}
      >
        <div className="qr-modal-heading">
          <strong id="location-link-title"><QrCode size={18} aria-hidden="true" /> Location link</strong>
          <button ref={closeButtonRef} type="button" className="icon-button" aria-label="Close location link dialog" onClick={onClose}><X size={18} /></button>
        </div>
        <p>This link opens the map with <strong>{locationName}</strong> as the starting point.</p>
        <label className="location-link-label" htmlFor="location-start-link">Link for this starting point</label>
        <input id="location-start-link" className="location-link-input" readOnly value={startUrl} onFocus={event => event.currentTarget.select()} />
        <button type="button" className="secondary-button copy-link-button" onClick={() => void copyLink()}><Copy size={17} aria-hidden="true" /> Copy link</button>
        <p className="copy-link-message" aria-live="polite">{copyMessage}</p>
        <p className="qr-link-note">QR signage is available only for locations approved in the verified campus registry.</p>
        <Link className="text-link qr-generator-link" to="/admin/qr" onClick={onClose}>Open verified QR code generator</Link>
        <Link className="primary-button qr-open-link" to={`/map?start=${encodeURIComponent(startNodeId)}`} onClick={onClose}>Open map at {locationName}</Link>
      </section>
    </div>
  )
}
