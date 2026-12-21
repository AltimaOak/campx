export type NodeType = 'gate' | 'junction' | 'door' | 'lift' | 'stairs' | 'landmark'

export interface CampusNode { id: string; x: number; y: number; z: number; type: NodeType }
export interface CampusEdge {
  from: string
  to: string
  distance: number
  accessible: boolean
  stairs: boolean
  lift: boolean
  restricted?: boolean
  landmark?: string
}
export interface Entrance { id: string; nodeId: string; label: string }
export interface Building {
  id: string; code: string; name: string; color: string; x: number; z: number;
  width: number; depth: number; height: number; entrances: Entrance[]
}
export interface Room { id: string; code: string; name: string; buildingId: string; floor: number; nodeId: string | null; aliases: string[]; category: string }
export interface Poi { id: string; name: string; buildingId: string; nodeId: string; category: string; color: string; aliases: string[] }
export interface QrLocation { id: string; label: string; nodeId: string; verified: boolean }
export interface Sign { id: string; label: string; color: string; nodeId: string; text: string; type: 'gateway' | 'directional' | 'building' | 'floor' | 'room' | 'emergency' | 'accessible' }
export interface CampusData {
  campus: { id: string; name: string; displayName: string; disclaimer: string; defaultStartNodeId: string }
  buildings: Building[]
  rooms: Room[]
  pois: Poi[]
  qrLocations: QrLocation[]
  graph: { nodes: CampusNode[]; edges: CampusEdge[] }
  signs: Sign[]
}
export interface SearchResult {
  id: string
  code: string
  name: string
  buildingId: string
  buildingName: string
  nodeId: string | null
  category: string
  color: string
  aliases: string[]
  kind: 'room' | 'poi' | 'building'
  floor?: number
}
