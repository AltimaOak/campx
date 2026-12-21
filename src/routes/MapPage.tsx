import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, QrCode, RotateCcw } from 'lucide-react'
import { loadCampus } from '../lib/data'
import type { CampusData, SearchResult } from '../lib/types'
import { buildSearchIndex, buildSearchResults } from '../lib/search'
import { findRoute } from '../lib/pathfinding'
import { readUrlState, writeUrlState } from '../lib/urlState'
import SearchBar from '../components/SearchBar'
import ShortcutChips from '../components/ShortcutChips'
import Map2D from '../components/Map2D'
import RouteInstructions from '../components/RouteInstructions'
import AccessibleToggle from '../components/AccessibleToggle'
import QrModal from '../components/QrModal'
import BuildingDetailsPanel from '../components/BuildingDetailsPanel'

const Map3D = lazy(() => import('../components/Map3D'))

export default function MapPage() {
  const [data, setData] = useState<CampusData | null>(null)
  const [loadError, setLoadError] = useState('')
  const [startId, setStartId] = useState('main-gate')
  const [destNodeId, setDestNodeId] = useState('')
  const [destinationId, setDestinationId] = useState('')
  const [view, setView] = useState<'2d' | '3d'>('2d')
  const [stepFree, setStepFree] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [selectedSearch, setSelectedSearch] = useState<SearchResult | null>(null)
  const [selectedBuildingId, setSelectedBuildingId] = useState('')
  const [locationNotice, setLocationNotice] = useState('')
  const [searchResetToken, setSearchResetToken] = useState(0)
  const [mapResetToken, setMapResetToken] = useState(0)

  useEffect(() => {
    loadCampus().then(loaded => {
      setData(loaded)
      const state = readUrlState(loaded.campus.defaultStartNodeId)
      const nodeIds = new Set(loaded.graph.nodes.map(node => node.id))
      const notices: string[] = []
      const start = nodeIds.has(state.start) ? state.start : loaded.campus.defaultStartNodeId
      if (state.start !== start) notices.push('That starting location is not in the campus map, so the main entrance is selected.')
      setStartId(start)
      setView(state.view)
      setStepFree(state.stepFree)
      setQrOpen(state.qr)
      if (state.dest) {
        const result = buildSearchResults(loaded).find(item => item.id === state.dest)
        if (result?.nodeId && nodeIds.has(result.nodeId)) {
          setDestNodeId(result.nodeId)
          setDestinationId(result.id)
          setSelectedSearch(result)
        } else {
          notices.push(result && !result.nodeId
            ? `${result.name} is listed, but its location has not been mapped.`
            : 'That destination is not in the campus map. Search for a listed place instead.')
        }
      }
      setLocationNotice(notices.join(' '))
    }).catch(error => setLoadError(error instanceof Error ? error.message : 'Could not load campus data'))
  }, [])

  useEffect(() => {
    if (!data) return
    writeUrlState({ start: startId, dest: destinationId, view, stepFree, qr: qrOpen })
  }, [data, startId, destinationId, view, stepFree, qrOpen])

  const searchItems = useMemo(() => data ? buildSearchResults(data) : [], [data])
  const fuse = useMemo(() => data ? buildSearchIndex(data) : null, [data])
  const destinationRoom = data?.rooms.find(room => room.id === destinationId)
  const destinationPoi = data?.pois.find(poi => poi.id === destinationId)
  const destination = data?.buildings.find(building => building.id === destinationId) ??
    data?.buildings.find(building => building.id === (destinationRoom?.buildingId ?? destinationPoi?.buildingId))
  const destinationName = destinationRoom?.name ?? destinationPoi?.name ?? destination?.name
  const route = useMemo(
    () => data && destNodeId ? findRoute(data, startId, destNodeId, stepFree, destinationName) : null,
    [data, startId, destNodeId, stepFree, destinationName],
  )

  function search(query: string) {
    if (!fuse || !query.trim()) { setSearchResults([]); return }
    setSearchResults(fuse.search(query).map(result => result.item))
  }
  function selectDestination(result: SearchResult) {
    if (!result.nodeId) {
      setSelectedSearch(null)
      setDestNodeId('')
      setDestinationId('')
      setSelectedBuildingId('')
      setLocationNotice(`${result.name} is listed, but its location has not been mapped. Please ask campus staff for directions.`)
      setStepIndex(0)
      return
    }
    setSelectedSearch(result)
    setDestNodeId(result.nodeId)
    setDestinationId(result.id)
    setSelectedBuildingId('')
    setLocationNotice('')
    setStepIndex(0)
  }
  function navigateToBuilding(buildingId: string) {
    const result = searchItems.find(item => item.id === buildingId)
    if (result) {
      selectDestination(result)
      return
    }
    setLocationNotice('That building is not available in the campus search data.')
  }
  function openBuildingDetails(buildingId: string) {
    setDestNodeId('')
    setDestinationId('')
    setSelectedSearch(null)
    setSelectedBuildingId(buildingId)
    setStepIndex(0)
    setLocationNotice('')
  }
  function reset() {
    setStartId(data?.campus.defaultStartNodeId ?? 'main-gate')
    setDestNodeId('')
    setDestinationId('')
    setSelectedBuildingId('')
    setStepIndex(0)
    setSelectedSearch(null)
    setLocationNotice('')
    setSearchResetToken(value => value + 1)
    setMapResetToken(value => value + 1)
  }
  function finishRoute() {
    setDestNodeId('')
    setDestinationId('')
    setSelectedSearch(null)
    setStepIndex(0)
    setSearchResetToken(value => value + 1)
  }

  if (loadError) return <main className="map-load-state" role="alert"><strong>Campus map could not be loaded.</strong><p>{loadError}</p><Link to="/">Return to the campus guide</Link></main>
  if (!data) return <main className="map-load-state" aria-live="polite"><div className="wordmark" style={{ fontSize: 28 }}>VPPCOE&VA</div><p>Loading campus map…</p></main>

  const startingBuilding = data.buildings.find(building => building.entrances.some(entrance => entrance.nodeId === startId))
  const startingName = startingBuilding?.id === 'main-gate' ? 'Main entrance' : startingBuilding?.name ?? 'Mapped campus point'
  const selectedBuilding = data.buildings.find(building => building.id === selectedBuildingId)

  return (
    <main className="app-shell">
      <header className="header">
        <Link to="/" className="wordmark map-wordmark"><ArrowLeft size={17} aria-hidden="true" /> VPPCOE&VA</Link>
        <span className="header-title">Campus map</span>
        <nav className="header-links" aria-label="Primary">
          <Link to="/about" className="mobile-keep">About</Link>
        </nav>
      </header>
      <section className="map-shell">
        <div className="map-search-panel floating">
          <div className="map-search-heading">
            <div><strong>Find a place</strong><span>Search for a room, building, or service.</span></div>
            <span className="map-prototype-badge" title="Campus layout is prototype data">Prototype</span>
          </div>
          <SearchBar key={searchResetToken} results={searchResults} onSearch={search} onSelect={selectDestination} onClear={() => setSearchResults([])} />
          <div className="map-shortcuts">
            <span className="map-shortcuts-label">Popular places</span>
            <ShortcutChips data={data} onSelect={(_nodeId, buildingId) => navigateToBuilding(buildingId)} />
          </div>
          <small className="map-data-note">Confirm directions with campus staff.</small>
        </div>
        {view === '2d'
          ? <Map2D key={mapResetToken} data={data} route={route} startId={startId} destinationId={destinationId} selectedBuildingId={selectedBuildingId} onSelectBuilding={buildingId => openBuildingDetails(buildingId)} searchResult={selectedSearch} />
          : <Suspense fallback={<div className="map-view-loading floating" role="status">Loading 3D campus view…</div>}>
            <Map3D key={mapResetToken} data={data} route={route} startId={startId} destinationId={destinationId} selectedBuildingId={selectedBuildingId} onSelectBuilding={buildingId => openBuildingDetails(buildingId)} />
          </Suspense>}
        {locationNotice && <div className="map-message floating" role="alert">{locationNotice}</div>}
        {destinationId && !route && (
          <div className="map-message map-route-error floating" role="alert">
            {stepFree ? 'No step-free route is available in the mapped paths.' : 'No route is available in the mapped paths.'}
            {stepFree && <button type="button" className="secondary-button" onClick={() => { setStepFree(false); setStepIndex(0) }}>Try regular route</button>}
          </div>
        )}
        {route && <RouteInstructions route={route} destination={destination} destinationName={destinationName} stepIndex={stepIndex} setStepIndex={setStepIndex} onReset={reset} onFinish={finishRoute} />}
        {selectedBuilding && <BuildingDetailsPanel key={selectedBuilding.id} building={selectedBuilding} data={data} onNavigate={id => {
          const result = searchItems.find(item => item.id === id)
          if (result) selectDestination(result)
          else setLocationNotice('This location is listed but cannot be reached from its mapped entrance.')
        }} onClose={() => setSelectedBuildingId('')} />}
        <div className="controls floating">
          <label className="control-label" htmlFor="map-start-select">Starting point</label>
          <select
            id="map-start-select"
            className="campus-select floating"
            value={startId}
            onChange={event => { setStartId(event.target.value); setStepIndex(0) }}
          >
            <option value="main-gate">Main entrance</option>
            <option value="parking-node">Parking</option>
            <option value="door-library">Library</option>
            <option value="door-lab">Lab Block</option>
            <option value="door-admin">Admin Office</option>
            <option value="door-aud">Auditorium</option>
          </select>
          <div className="map-control-options">
            <div className="control-row" role="group" aria-label="Map style">
              <button type="button" aria-pressed={view === '2d'} className={view === '2d' ? 'active' : ''} onClick={() => setView('2d')}>2D map</button>
              <button type="button" aria-pressed={view === '3d'} className={view === '3d' ? 'active' : ''} onClick={() => setView('3d')}>3D map</button>
            </div>
            <div className="map-actions">
              <AccessibleToggle checked={stepFree} onChange={value => { setStepFree(value); setStepIndex(0) }} />
              <button type="button" className="map-action-button" aria-label="Show a location link" title="Location link" onClick={() => setQrOpen(true)}><QrCode size={18} /><span className="visually-hidden">Location link</span></button>
              <button type="button" className="map-action-button" aria-label="Clear destination" title="Start over" onClick={reset}><RotateCcw size={18} /><span className="visually-hidden">Start over</span></button>
            </div>
          </div>
        </div>
      </section>
      <QrModal open={qrOpen} startNodeId={startId} locationName={startingName} onClose={() => setQrOpen(false)} />
    </main>
  )
}
