import type { CampusData, QrLocation } from './types'

export function getVerifiedQrLocations(data: CampusData): QrLocation[] {
  const navigationPoints = new Set(data.graph.nodes.map(node => node.id))
  return data.qrLocations.filter(location => location.verified && navigationPoints.has(location.nodeId))
}

export function createQrLocationUrl(data: CampusData, locationId: string, origin: string): string {
  const location = getVerifiedQrLocations(data).find(item => item.id === locationId)
  if (!location) throw new Error('This location is not approved for QR signage.')

  const parsedOrigin = new URL(origin)
  if (parsedOrigin.username || parsedOrigin.password || parsedOrigin.pathname !== '/' ||
    parsedOrigin.search || parsedOrigin.hash) {
    throw new Error('QR location links require a clean application origin.')
  }
  const url = new URL('/map', parsedOrigin.origin)
  const localDevelopmentHosts = ['localhost', '127.0.0.1', '[::1]']
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && localDevelopmentHosts.includes(url.hostname))) {
    throw new Error('QR location links must use HTTPS.')
  }
  url.searchParams.set('start', location.nodeId)
  return url.toString()
}
