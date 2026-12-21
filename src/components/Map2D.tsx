import type { CampusData, SearchResult } from '../lib/types'
import type { FoundRoute } from '../lib/pathfinding'
import { LocateFixed, ZoomIn, ZoomOut } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'

interface Props {
  data: CampusData
  route: FoundRoute | null
  startId: string
  destinationId: string
  selectedBuildingId?: string
  onSelectBuilding?: (buildingId: string, nodeId: string) => void
  searchResult?: SearchResult | null
}

export default function Map2D({ data, route, startId, destinationId, selectedBuildingId, onSelectBuilding, searchResult }: Props) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ pointerId: number; x: number; y: number; panX: number; panY: number } | null>(null)
  const dragged = useRef(false)
  const nodeMap = useMemo(() => new Map(data.graph.nodes.map(node => [node.id, node])), [data.graph.nodes])
  const routeNodes = useMemo(() => route?.nodes.map(id => nodeMap.get(id)).filter(Boolean) ?? [], [route, nodeMap])
  const routeD = useMemo(() => routeNodes.map((node, index) => `${index === 0 ? 'M' : 'L'} ${node!.x} ${node!.z}`).join(' '), [routeNodes])
  const start = nodeMap.get(startId) ?? nodeMap.get(data.campus.defaultStartNodeId)!
  const destinationNode = searchResult?.nodeId ? nodeMap.get(searchResult.nodeId) : routeNodes.at(-1)
  const destinationRoom = data.rooms.find(room => room.id === destinationId)
  const destinationPoi = data.pois.find(poi => poi.id === destinationId)
  const routeBuildingId = destinationRoom?.buildingId ?? destinationPoi?.buildingId ?? destinationId
  const width = 1000 / zoom
  const height = 920 / zoom
  const viewX = 500 + pan.x - width / 2
  const viewY = 460 + pan.y - height / 2

  function changeZoom(nextZoom: number) {
    const boundedZoom = Math.max(1, Math.min(3, nextZoom))
    setZoom(boundedZoom)
    if (boundedZoom === 1) setPan({ x: 0, y: 0 })
  }

  return (
    <div className="map-2d map-canvas">
    <svg
      className="map-svg"
      viewBox={`${viewX} ${viewY} ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      role="application"
      aria-label="Interactive VPPCOE and VA campus map. Drag to move the map; use the zoom buttons to adjust its size."
      onPointerDown={event => {
        dragged.current = false
        if (event.button !== 0 || zoom === 1 ||
          (event.target instanceof Element && event.target.closest('[role="button"]'))) return
        drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={event => {
        const activeDrag = drag.current
        if (!activeDrag || activeDrag.pointerId !== event.pointerId) return
        const rect = event.currentTarget.getBoundingClientRect()
        const deltaX = (event.clientX - activeDrag.x) * width / rect.width
        const deltaY = (event.clientY - activeDrag.y) * height / rect.height
        if (Math.abs(deltaX) + Math.abs(deltaY) > 2) dragged.current = true
        const maxX = (1000 - width) / 2
        const maxY = (920 - height) / 2
        setPan({
          x: Math.max(-maxX, Math.min(maxX, activeDrag.panX - deltaX)),
          y: Math.max(-maxY, Math.min(maxY, activeDrag.panY - deltaY)),
        })
      }}
      onPointerUp={event => {
        if (drag.current?.pointerId === event.pointerId) drag.current = null
      }}
      onPointerCancel={() => { drag.current = null }}
    >
      <rect width="1000" height="920" fill="#F5F0E6" />
      <path d="M40 850 C180 820 300 820 470 780 C660 730 760 690 950 720" fill="none" stroke="#D8D4CA" strokeWidth="44" strokeLinecap="round" />
      {data.graph.edges.map((edge, index) => {
        const from = nodeMap.get(edge.from)
        const to = nodeMap.get(edge.to)
        if (!from || !to) return null
        return <line key={index} x1={from.x} y1={from.z} x2={to.x} y2={to.z} stroke={edge.restricted ? '#E85D75' : edge.lift ? '#2EC4B6' : '#D8D4CA'} strokeWidth={edge.lift ? 5 : 2} strokeDasharray={edge.restricted ? '3 6' : edge.stairs ? '8 8' : undefined} />
      })}
      {data.buildings.map(building => {
        const focused = Boolean(destinationId) && ![routeBuildingId, 'main-gate'].includes(building.id)
        const selected = selectedBuildingId === building.id
        const color = building.id === 'main-gate' ? '#F28C28' : building.color
        return (
          <g
            key={building.id}
            opacity={focused && !selected ? 0.25 : 1}
            role="button"
            tabIndex={0}
            aria-label={`Show details for ${building.name}`}
            aria-pressed={selected}
            onClick={() => {
              if (dragged.current) { dragged.current = false; return }
              onSelectBuilding?.(building.id, building.entrances[0]?.nodeId ?? building.id)
            }}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelectBuilding?.(building.id, building.entrances[0]?.nodeId ?? building.id)
              }
            }}
            style={{ cursor: zoom > 1 ? 'grab' : 'pointer' }}
          >
            <rect x={building.x - building.width / 2} y={building.z - building.depth / 2} width={building.width} height={building.depth} rx={12} fill={color} fillOpacity={building.id === 'main-gate' ? 0.9 : 0.20} stroke={selected ? '#111827' : color} strokeWidth={selected ? 7 : building.id === 'main-gate' ? 4 : 3} />
            {building.entrances.map(entrance => {
              const node = nodeMap.get(entrance.nodeId)
              return node ? <circle key={entrance.id} cx={node.x} cy={node.z} r={8} fill="#fff" stroke={color} strokeWidth={3} /> : null
            })}
            <g transform={`translate(${building.x - building.width / 2 + 12} ${building.z - 8})`}>
              <rect width={Math.min(building.width - 24, 150)} height={38} rx={19} fill="#fff" stroke="rgba(17,24,39,.18)" />
              <rect x={2} y={2} width={34} height={34} rx={17} fill={color} />
              <text x={44} y={24} fill="#111827" fontFamily="Manrope" fontSize="12" fontWeight="800" letterSpacing=".5">{building.name.toUpperCase()}</text>
            </g>
          </g>
        )
      })}
      {route && <path d={routeD} fill="none" stroke="#111827" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />}
      {route && <path d={routeD} fill="none" stroke="#F28C28" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" style={{ strokeDasharray: 1200, animation: 'routeDraw 700ms ease-out' }} />}
      {start && (
        <g transform={`translate(${start.x} ${start.z})`} aria-label="Your position">
          <circle r={22} fill="#111827" fillOpacity=".12" />
          <path d="M0 -14 L12 12 L0 7 L-12 12 Z" fill="#F28C28" stroke="#111827" strokeWidth="3" />
        </g>
      )}
      {destinationNode && destinationId && (
        <g transform={`translate(${destinationNode.x} ${destinationNode.z})`}>
          <circle r={16} fill="#111827" />
          <circle r={7} fill="#F28C28" />
        </g>
      )}
      <style>{`@keyframes routeDraw { from { stroke-dashoffset: 1200 } to { stroke-dashoffset: 0 } }`}</style>
    </svg>
    <div className="map-zoom-controls floating" role="group" aria-label="Map zoom controls">
      <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => changeZoom(zoom + 0.4)}><ZoomIn size={19} /></button>
      <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom <= 1} onClick={() => changeZoom(zoom - 0.4)}><ZoomOut size={19} /></button>
      <button type="button" aria-label="Reset map view" title="Reset map view" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }) }}><LocateFixed size={18} /></button>
    </div>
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
