import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import type { FoundRoute } from '../lib/pathfinding'
import type { Building } from '../lib/types'
import SignPlate from './SignPlate'
import { MapPin } from 'lucide-react'

interface Props {
  route: FoundRoute
  destination: Building | undefined
  destinationName?: string
  stepIndex: number
  setStepIndex: (index: number) => void
  onReset: () => void
  onFinish: () => void
}

export default function RouteInstructions({ route, destination, destinationName, stepIndex, setStepIndex, onReset, onFinish }: Props) {
  const step = route.steps[Math.min(stepIndex, route.steps.length - 1)]
  return (
    <aside className="route-panel floating" aria-live="polite">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontFamily: 'Manrope', fontSize: 14 }}>{destinationName ?? destination?.name ?? 'Destination'}</strong>
        <button type="button" className="icon-button" aria-label="Reset route" onClick={onReset}><RotateCcw size={18} /></button>
      </div>
      <div className="route-summary">
        <span>{route.distance} m route</span>
        <span>{route.steps.length} directions</span>
      </div>
      <div className="step-progress" aria-label={`Step ${stepIndex + 1} of ${route.steps.length}`}>
        {route.steps.map((_, index) => <i key={index} className={index <= stepIndex ? 'done' : ''} />)}
      </div>
      <div className="step-current">{step.text}</div>
      {step.signLabel && <div style={{ marginTop: 12 }}><SignPlate label={step.signLabel} color={step.signColor ?? '#111827'} icon={MapPin} arrow /></div>}
      <small style={{ display: 'block', marginTop: 10, color: 'var(--grey-1)' }}>{step.distance} m · {step.landmark ?? 'Follow the orange route'}</small>
      <div className="route-actions">
        <button type="button" className="secondary-button" disabled={stepIndex === 0} onClick={() => setStepIndex(stepIndex - 1)}><ArrowLeft size={18} /> Previous</button>
        <button type="button" className="primary-button" onClick={() => stepIndex < route.steps.length - 1 ? setStepIndex(stepIndex + 1) : onFinish()}>{stepIndex < route.steps.length - 1 ? 'Next' : 'Finish'} <ArrowRight size={18} /></button>
      </div>
    </aside>
  )
}
