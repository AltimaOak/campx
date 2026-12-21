import type { CampusData } from './types'

const campusCache = new Map<string, CampusData>()
const campusRequests = new Map<string, Promise<CampusData>>()

export function loadCampus(campusId = 'vppcoe'): Promise<CampusData> {
  const cached = campusCache.get(campusId)
  if (cached) return Promise.resolve(cached)
  const pending = campusRequests.get(campusId)
  if (pending) return pending
  const request = fetch(`/campus-data/${campusId}.json`, { signal: AbortSignal.timeout(15000) })
    .then(response => {
      if (!response.ok) throw new Error(`Could not load campus data: ${response.status}`)
      return response.json()
    })
    .then(validateCampusData)
    .then(data => {
      campusCache.set(campusId, data)
      return data
    })
    .catch(error => {
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        throw new Error('Campus data request timed out. Check your connection and try again.')
      }
      throw error
    })
    .finally(() => campusRequests.delete(campusId))
  campusRequests.set(campusId, request)
  return request
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function collectIds(items: unknown, label: string): Set<string> {
  if (!Array.isArray(items)) throw new Error(`Campus data is missing the ${label} list`)
  const ids = new Set<string>()
  items.forEach((item, index) => {
    if (!isRecord(item) || typeof item.id !== 'string' || !item.id) {
      throw new Error(`Campus data has an invalid ${label} entry at index ${index}`)
    }
    if (ids.has(item.id)) throw new Error(`Campus data contains duplicate ${label} ID "${item.id}"`)
    ids.add(item.id)
  })
  return ids
}

export function validateCampusData(value: unknown): CampusData {
  if (!isRecord(value) || !isRecord(value.campus) || !isRecord(value.graph)) {
    throw new Error('Campus data has an invalid top-level structure')
  }

  if (!Array.isArray(value.buildings) || !Array.isArray(value.rooms) || !Array.isArray(value.pois) ||
    !Array.isArray(value.qrLocations)) {
    throw new Error('Campus data is missing buildings, rooms, facilities, or QR locations')
  }
  const buildingItems = value.buildings
  const roomItems = value.rooms
  const poiItems = value.pois
  const qrLocationItems = value.qrLocations
  const buildings = collectIds(buildingItems, 'building')
  collectIds(roomItems, 'room')
  collectIds(poiItems, 'facility')
  collectIds(qrLocationItems, 'QR location')
  const nodes = collectIds(value.graph.nodes, 'navigation point')
  const edges = value.graph.edges
  const signs = value.signs

  if (typeof value.campus.defaultStartNodeId !== 'string' || !nodes.has(value.campus.defaultStartNodeId)) {
    throw new Error('Campus data default starting point does not match a navigation point')
  }
  if (!Array.isArray(edges) || !Array.isArray(signs)) {
    throw new Error('Campus data is missing navigation paths or signs')
  }

  buildingItems.forEach((building, index) => {
    if (!isRecord(building) || !Array.isArray(building.entrances)) {
      throw new Error(`Building at index ${index} has no valid entrance list`)
    }
    building.entrances.forEach(entrance => {
      if (!isRecord(entrance) || typeof entrance.nodeId !== 'string' || !nodes.has(entrance.nodeId)) {
        throw new Error(`Building "${String(building.id)}" has an entrance with an unknown navigation point`)
      }
    })
  })
  roomItems.forEach((room, index) => {
    if (!isRecord(room) || typeof room.buildingId !== 'string' || !buildings.has(room.buildingId) ||
      (typeof room.nodeId === 'string' && !nodes.has(room.nodeId)) ||
      (room.nodeId !== null && typeof room.nodeId !== 'string') ||
      typeof room.floor !== 'number' || !Number.isInteger(room.floor) || room.floor < 0) {
      throw new Error(`Room at index ${index} has an invalid building, floor, or navigation point`)
    }
  })
  poiItems.forEach((poi, index) => {
    if (!isRecord(poi) || typeof poi.buildingId !== 'string' || !buildings.has(poi.buildingId) ||
      typeof poi.nodeId !== 'string' || !nodes.has(poi.nodeId)) {
      throw new Error(`Facility at index ${index} has an invalid building or navigation point`)
    }
  })
  qrLocationItems.forEach((location, index) => {
    if (!isRecord(location) || typeof location.label !== 'string' || !location.label ||
      typeof location.nodeId !== 'string' || !nodes.has(location.nodeId) ||
      typeof location.verified !== 'boolean') {
      throw new Error(`QR location at index ${index} has an invalid label, verification status, or navigation point`)
    }
  })
  edges.forEach((edge, index) => {
    if (!isRecord(edge) || typeof edge.from !== 'string' || !nodes.has(edge.from) ||
      typeof edge.to !== 'string' || !nodes.has(edge.to) ||
      typeof edge.distance !== 'number' || !Number.isFinite(edge.distance) || edge.distance <= 0 ||
      typeof edge.accessible !== 'boolean' || typeof edge.stairs !== 'boolean' || typeof edge.lift !== 'boolean' ||
      (edge.restricted !== undefined && typeof edge.restricted !== 'boolean')) {
      throw new Error(`Navigation path at index ${index} has invalid endpoints or attributes`)
    }
  })
  signs.forEach((sign, index) => {
    if (!isRecord(sign) || typeof sign.nodeId !== 'string' || !nodes.has(sign.nodeId)) {
      throw new Error(`Campus sign at index ${index} references an unknown navigation point`)
    }
  })

  return value as unknown as CampusData
}
