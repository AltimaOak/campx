import { Accessibility } from 'lucide-react'

export default function AccessibleToggle({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" className="map-action-button" aria-label="Step-free route" aria-pressed={checked} onClick={() => onChange(!checked)} title="Step-free route" style={checked ? { borderColor: 'var(--library-teal)', background: 'rgba(46,196,182,0.12)' } : undefined}>
      <Accessibility size={18} />
      <span className="visually-hidden">Step-free route</span>
    </button>
  )
}
