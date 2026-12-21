import { Canvas } from '@react-three/fiber'
import { Html, OrbitControls } from '@react-three/drei'
import { useMemo } from 'react'
import type { CampusData } from '../lib/types'
import type { FoundRoute } from '../lib/pathfinding'

interface Props {
  data: CampusData
  route: FoundRoute | null
  startId: string
  destinationId: string
  selectedBuildingId?: string
  onSelectBuilding?: (buildingId: string, nodeId: string) => void
}

export default function Map3D({ data, route, startId, destinationId, selectedBuildingId, onSelectBuilding }: Props) {
  const nodeMap = useMemo(() => new Map(data.graph.nodes.map(node => [node.id, node])), [data.graph.nodes])
  const start = nodeMap.get(startId) ?? nodeMap.get(data.campus.defaultStartNodeId)!
  const routeNodes = useMemo(() => route?.nodes.map(id => nodeMap.get(id)).filter(Boolean) ?? [], [route, nodeMap])
  const destinationRoom = data.rooms.find(room => room.id === destinationId)
  const destinationPoi = data.pois.find(poi => poi.id === destinationId)
  const routeBuildingId = destinationRoom?.buildingId ?? destinationPoi?.buildingId ?? destinationId
  return (
    <div className="map-canvas map-3d" role="region" aria-label="Interactive 3D campus map">
      <label className="visually-hidden" htmlFor="map3d-building-select">Select a building to view its details</label>
      <select
        id="map3d-building-select"
        className="map3d-building-select"
        value={selectedBuildingId ?? ''}
        onChange={event => {
          const building = data.buildings.find(item => item.id === event.target.value)
          if (building) onSelectBuilding?.(building.id, building.entrances[0]?.nodeId ?? building.id)
        }}
      >
        <option value="">Select a building…</option>
        {data.buildings.map(building => <option key={building.id} value={building.id}>{building.name}</option>)}
      </select>
      <Canvas camera={{ position: [600, 1250, 800], fov: 34 }} shadows dpr={[1, 1.5]}>
        <color attach="background" args={['#F5F0E6']} />
        <ambientLight intensity={1.1} />
        <directionalLight position={[300, 700, 400]} intensity={1.7} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
          <planeGeometry args={[1000, 920]} />
          <meshStandardMaterial color="#EAE6DC" />
        </mesh>
        {data.graph.edges.map((edge, index) => {
          const from = nodeMap.get(edge.from)
          const to = nodeMap.get(edge.to)
          if (!from || !to) return null
          const length = Math.hypot(to.x - from.x, to.z - from.z)
          const angle = -Math.atan2(to.z - from.z, to.x - from.x)
          const midpoint = [(from.x + to.x) / 2 - 500, 2, (from.z + to.z) / 2 - 460]
          const color = edge.restricted ? '#D58C8C' : edge.lift ? '#2E9C91' : edge.stairs ? '#9D988D' : '#C5C0B5'
          return (
            <mesh key={index} position={midpoint as [number, number, number]} rotation={[0, angle, 0]}>
              <boxGeometry args={[length, 2, 9]} />
              <meshStandardMaterial color={color} />
            </mesh>
          )
        })}
        {data.buildings.map(building => {
          const dimmed = Boolean(destinationId) && ![routeBuildingId, 'main-gate'].includes(building.id)
          const selected = selectedBuildingId === building.id
          const color = selected ? '#111827' : dimmed ? '#B9B6AE' : building.color
          return (
            <group key={building.id} position={[building.x - 500, building.height / 2, building.z - 460]}>
              <mesh position={[0, -building.height / 2 + 2, 0]} receiveShadow>
                <boxGeometry args={[building.width + 12, 4, building.depth + 12]} />
                <meshStandardMaterial color="#D3CFC5" />
              </mesh>
              <mesh
                castShadow
                receiveShadow
                onClick={event => {
                  event.stopPropagation()
                  onSelectBuilding?.(building.id, building.entrances[0]?.nodeId ?? building.id)
                }}
                onPointerOver={() => { document.body.style.cursor = 'pointer' }}
                onPointerOut={() => { document.body.style.cursor = 'auto' }}
              >
                <boxGeometry args={[building.width, building.height, building.depth]} />
                <meshStandardMaterial color={color} roughness={0.78} />
              </mesh>
              <Html position={[0, building.height / 2 + 24, 0]} center distanceFactor={125}>
                <span className={`map3d-label${selected ? ' selected' : ''}`}>{building.name}</span>
              </Html>
            </group>
          )
        })}
        {routeNodes.slice(1).map((node, index) => {
          const previous = routeNodes[index]
          if (!previous || !node) return null
          const midpoint = [(previous.x + node.x) / 2 - 500, 8, (previous.z + node.z) / 2 - 460]
          const length = Math.hypot(node.x - previous.x, node.z - previous.z)
          const angle = -Math.atan2(node.z - previous.z, node.x - previous.x)
          return (
            <mesh key={index} position={midpoint as [number, number, number]} rotation={[0, angle, 0]}>
              <boxGeometry args={[length, 8, 14]} />
              <meshStandardMaterial color="#E87517" />
            </mesh>
          )
        })}
        {start && (
          <mesh position={[start.x - 500, 18, start.z - 460]} rotation={[0, Math.PI, 0]}>
            <coneGeometry args={[18, 44, 3]} />
            <meshStandardMaterial color="#F28C28" />
          </mesh>
        )}
        {routeNodes.at(-1) && (
          <mesh position={[routeNodes.at(-1)!.x - 500, 28, routeNodes.at(-1)!.z - 460]}>
            <cylinderGeometry args={[12, 12, 55, 16]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        )}
        <OrbitControls makeDefault enablePan minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 3} minDistance={600} maxDistance={1700} />
      </Canvas>
      <div className="map-3d-hint floating">3D overview · drag to rotate · pinch or scroll to zoom</div>
      <details className="map-legend floating">
        <summary>Map key</summary>
        <div className="map-legend-items">
          <span><i className="legend-start" /> Starting point</span>
          <span><i className="legend-destination" /> Destination</span>
          <span><i className="legend-walk" /> Walk path</span>
          <span><i className="legend-lift" /> Lift path</span>
          <span><i className="legend-stairs" /> Stairs</span>
          <span><i className="legend-restricted" /> Restricted path</span>
        </div>
      </details>
    </div>
  )
}
