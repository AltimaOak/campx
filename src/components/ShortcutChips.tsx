import { BookOpen, FlaskConical, Building2, Theater, ParkingSquare, DoorOpen } from 'lucide-react'
import type { CampusData } from '../lib/types'
import SignPlate from './SignPlate'

interface Props { data: CampusData; onSelect: (nodeId: string, destId: string) => void }

export default function ShortcutChips({ data, onSelect }: Props) {
  const chips = [
    { label: 'Main Gate', building: 'main-gate', icon: DoorOpen, color: '#F28C28' },
    { label: 'Library', building: 'library', icon: BookOpen, color: '#2EC4B6' },
    { label: 'Lab Block', building: 'lab-block', icon: FlaskConical, color: '#4A90E2' },
    { label: 'Admin Office', building: 'admin-office', icon: Building2, color: '#F28C28' },
    { label: 'Auditorium', building: 'auditorium', icon: Theater, color: '#E85D75' },
    { label: 'Parking', building: 'parking', icon: ParkingSquare, color: '#9B7EDE' },
  ]
  return (
    <div className="shortcut-row" aria-label="Campus shortcuts">
      {chips.map(chip => {
        const building = data.buildings.find(item => item.id === chip.building)
        const nodeId = building?.entrances[0]?.nodeId ?? chip.building
        return <SignPlate key={chip.label} label={chip.label} color={chip.color} icon={chip.icon} onClick={() => onSelect(nodeId, chip.building)} />
      })}
    </div>
  )
}
