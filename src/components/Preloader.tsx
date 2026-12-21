import { useEffect, useRef, useState } from 'react'

interface Props {
  visible: boolean
}

const MIN_VISIBLE_MS = 900
const EXIT_TRANSITION_MS = 320

export default function Preloader({ visible }: Props) {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'hidden'>('visible')
  const startedAt = useRef(0)

  useEffect(() => {
    if (visible) {
      startedAt.current = performance.now()
      const frame = window.requestAnimationFrame(() => setPhase('visible'))
      return () => window.cancelAnimationFrame(frame)
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const remaining = reducedMotion ? 0 : Math.max(0, MIN_VISIBLE_MS - (performance.now() - startedAt.current))
    let exitTimeout = 0
    const hideTimeout = window.setTimeout(() => {
      if (reducedMotion) {
        setPhase('hidden')
        return
      }
      setPhase('exiting')
      exitTimeout = window.setTimeout(() => setPhase('hidden'), EXIT_TRANSITION_MS)
    }, remaining)
    return () => {
      window.clearTimeout(hideTimeout)
      window.clearTimeout(exitTimeout)
    }
  }, [visible])

  if (phase === 'hidden' && !visible) return null

  return (
    <div
      className={`preloader${phase === 'exiting' ? ' preloader-exiting' : ''}`}
      role={visible ? 'status' : undefined}
      aria-live={visible ? 'polite' : undefined}
      aria-label={visible ? 'Preparing the campus guide' : undefined}
      aria-hidden={!visible}
    >
      <div className="preloader-content">
        <div className="preloader-wordmark">VPPCOE&amp;VA</div>
        <svg className="preloader-building" viewBox="0 0 180 100" fill="none" aria-hidden="true">
          <path pathLength="1" d="M22 84V48L52 28V84M52 84V18H128V84M128 84V42L158 58V84M14 84H166M67 37H79M101 37H113M67 52H79M101 52H113M67 67H79M101 67H113" />
        </svg>
        <p className="preloader-tagline">Discover. Navigate. Experience.</p>
        <div className="preloader-progress" role="presentation"><span /></div>
        <span className="preloader-status">Preparing your campus guide</span>
      </div>
    </div>
  )
}
