import Fuse from 'fuse.js'
import type { CampusData, SearchResult } from './types'

export function buildSearchResults(data: CampusData): SearchResult[] {
  const buildingById = new Map(data.buildings.map(building => [building.id, building]))
  const buildings = data.buildings.map(building => ({
    id: building.id, code: building.code, name: building.name,
    buildingId: building.id, buildingName: building.name,
    nodeId: building.entrances[0]?.nodeId ?? data.campus.defaultStartNodeId,
    category: 'Building', color: building.color, aliases: [building.code], kind: 'building' as const,
  }))
  const rooms = data.rooms.map(room => ({
    id: room.id, code: room.code, name: room.name, buildingId: room.buildingId,
    buildingName: buildingById.get(room.buildingId)?.name ?? 'Building information unavailable',
    nodeId: room.nodeId, category: room.category,
    color: buildingById.get(room.buildingId)?.color ?? '#111827',
    aliases: [...room.aliases, buildingById.get(room.buildingId)?.name ?? ''], kind: 'room' as const, floor: room.floor,
  }))
  const pois = data.pois.map(poi => ({
    id: poi.id, code: poi.category, name: poi.name, buildingId: poi.buildingId,
    buildingName: buildingById.get(poi.buildingId)?.name ?? 'Building information unavailable',
    nodeId: poi.nodeId, category: poi.category, color: poi.color,
    aliases: [...poi.aliases, buildingById.get(poi.buildingId)?.name ?? ''], kind: 'poi' as const,
  }))
  return [...rooms, ...pois, ...buildings]
}

export function buildSearchIndex(data: CampusData) {
  return new Fuse(buildSearchResults(data), {
    keys: ['name', 'code', 'aliases', 'category'],
    threshold: 0.32,
    includeMatches: true,
  })
}
