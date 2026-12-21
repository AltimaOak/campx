import { ArrowRight, Building2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { CampusData, Building } from '../lib/types'

function formatFloor(floor: number) {
  if (floor === 0) return 'Ground floor'
  if (floor === 1) return 'First floor'
  if (floor === 2) return 'Second floor'
  if (floor === 3) return 'Third floor'
  return `Floor ${floor}`
}

interface Props {
  building: Building
  data: CampusData
  onNavigate: (destinationId: string) => void
  onClose: () => void
}

export default function BuildingDetailsPanel({ building, data, onNavigate, onClose }: Props) {
  const [selectedFloor, setSelectedFloor] = useState<number | 'all'>('all')
  const rooms = useMemo(
    () => data.rooms.filter(room => room.buildingId === building.id).sort((a, b) => a.floor - b.floor || a.name.localeCompare(b.name)),
    [building.id, data.rooms],
  )
  const facilities = data.pois.filter(poi => poi.buildingId === building.id)
  const floors = [...new Set(rooms.map(room => room.floor))].sort((a, b) => a - b)
  const visibleRooms = selectedFloor === 'all' ? rooms : rooms.filter(room => room.floor === selectedFloor)
  const entrance = building.entrances[0]

  return (
    <aside className="building-panel floating" aria-labelledby="building-panel-title" aria-live="polite">
      <div className="building-panel-heading">
        <span className="building-panel-icon"><Building2 size={20} aria-hidden="true" /></span>
        <div className="building-panel-title">
          <strong id="building-panel-title">{building.name}</strong>
          <small>{building.code}</small>
        </div>
        <button type="button" className="icon-button" aria-label="Close building details" onClick={onClose}><X size={18} /></button>
      </div>

      <p className="building-panel-note">Showing rooms and facilities listed in the current campus dataset.</p>
      <button
        type="button"
        className="primary-button building-navigate"
        disabled={!entrance}
        onClick={() => entrance && onNavigate(building.id)}
      >
        Directions to this building <ArrowRight size={17} aria-hidden="true" />
      </button>

      {floors.length > 0 ? (
        <section className="building-section" aria-label="Rooms by floor">
          <div className="building-section-heading">
            <strong>Rooms</strong>
            <label>
              <span className="visually-hidden">Show rooms on floor</span>
              <select value={selectedFloor} onChange={event => setSelectedFloor(event.target.value === 'all' ? 'all' : Number(event.target.value))}>
                <option value="all">All listed floors</option>
                {floors.map(floor => <option key={floor} value={floor}>{formatFloor(floor)}</option>)}
              </select>
            </label>
          </div>
          <ul className="building-directory">
            {visibleRooms.map(room => (
              <li key={room.id}>
                <button type="button" disabled={!room.nodeId} onClick={() => onNavigate(room.id)}>
                  <span><strong>{room.name}</strong><small>{room.code} · {formatFloor(room.floor)}{room.nodeId ? '' : ' · Location not mapped'}</small></span>
                  {room.nodeId && <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="building-empty">Room and floor listings are not available for this building yet.</p>
      )}

      <section className="building-section" aria-label="Facilities">
        <strong>Facilities</strong>
        {facilities.length > 0 ? (
          <ul className="facility-list">
            {facilities.map(facility => (
              <li key={facility.id}>
                <button type="button" onClick={() => onNavigate(facility.id)}>{facility.name}<ArrowRight size={15} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        ) : <p className="building-empty">No facilities are listed for this building.</p>}
      </section>

      <p className="building-data-note">Department descriptions and verified floorplans have not been provided.</p>
    </aside>
  )
}
