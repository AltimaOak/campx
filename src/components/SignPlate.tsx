import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'

interface SignPlateProps {
  label: string
  color: string
  icon: LucideIcon
  arrow?: boolean
  className?: string
  onClick?: () => void
}

export default function SignPlate({ label, color, icon: Icon, arrow = false, className = '', onClick }: SignPlateProps) {
  const content = (
    <>
      <span className="sign-plate-icon" style={{ background: color }}><Icon /></span>
      <span>{label}</span>
      {arrow && <ArrowRight className="sign-plate-arrow" size={18} />}
    </>
  )
  if (onClick) return <button type="button" className={`sign-plate ${className}`} onClick={onClick}>{content}</button>
  return <span className={`sign-plate ${className}`}>{content}</span>
}
