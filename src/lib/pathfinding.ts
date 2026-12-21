import type { CampusData, CampusEdge } from './types'

export interface RouteStep {
  text: string
  distance: number
  landmark?: string
  signColor?: string
  signLabel?: string
}

export interface FoundRoute {
  nodes: string[]
  distance: number
  steps: RouteStep[]
}

export function findRoute(
  data: CampusData,
  startId: string,
  destNodeId: string,
  stepFree = false,
  destinationName = 'destination',
): FoundRoute | null {
  const nodes = new Map(data.graph.nodes.map(node => [node.id, node]))
  const adjacency = new Map<string, CampusEdge[]>()
  data.graph.edges.forEach(edge => {
    if (edge.restricted || (stepFree && (!edge.accessible || edge.stairs))) return
    adjacency.set(edge.from, [...(adjacency.get(edge.from) ?? []), edge])
    adjacency.set(edge.to, [...(adjacency.get(edge.to) ?? []), { ...edge, from: edge.to, to: edge.from }])
  })
  if (!nodes.has(startId) || !nodes.has(destNodeId)) return null

  const remaining = new Set(nodes.keys())
  const cameFrom = new Map<string, { nodeId: string; edge: CampusEdge }>()
  const distances = new Map<string, number>([[startId, 0]])

  while (remaining.size) {
    let current = ''
    let best = Number.POSITIVE_INFINITY
    remaining.forEach(id => {
      const score = distances.get(id) ?? Number.POSITIVE_INFINITY
      if (score < best) { best = score; current = id }
    })
    if (!current || best === Number.POSITIVE_INFINITY) break
    if (current === destNodeId) {
      const path = [current]
      const edges: CampusEdge[] = []
      while (cameFrom.has(current)) {
        const previous = cameFrom.get(current)!
        edges.unshift(previous.edge)
        current = previous.nodeId
        path.unshift(current)
      }
      const distance = Math.round(distances.get(destNodeId) ?? 0)
      return { nodes: path, distance, steps: buildSteps(data, edges, destinationName) }
    }
    remaining.delete(current)
    for (const edge of adjacency.get(current) ?? []) {
      const tentative = (distances.get(current) ?? 0) + edge.distance
      if (remaining.has(edge.to) && tentative < (distances.get(edge.to) ?? Number.POSITIVE_INFINITY)) {
        cameFrom.set(edge.to, { nodeId: current, edge })
        distances.set(edge.to, tentative)
      }
    }
  }
  return null
}

function buildSteps(data: CampusData, edges: CampusEdge[], destinationName: string): RouteStep[] {
  if (edges.length === 0) return [{ text: `You are already at ${destinationName}`, distance: 0 }]
  const nodes = new Map(data.graph.nodes.map(node => [node.id, node]))
  const signs = new Map(data.signs.map(sign => [sign.nodeId, sign]))
  const steps: RouteStep[] = []
  let segmentDistance = 0

  edges.forEach((edge, index) => {
    segmentDistance += edge.distance
    const sign = signs.get(edge.to)
    const last = index === edges.length - 1
    const floorChanged = nodes.get(edge.from)?.y !== nodes.get(edge.to)?.y
    if (last || edge.landmark || edge.lift || edge.stairs || floorChanged || sign) {
      const text = last
        ? `Arrive at ${destinationName}`
        : edge.lift
          ? 'Use the mapped lift'
          : edge.stairs
            ? 'Use the mapped stairs'
            : edge.landmark || sign
              ? `Continue toward ${edge.landmark ?? sign?.label}`
              : 'Continue along the mapped route'
      steps.push({
        text,
        distance: Math.round(segmentDistance),
        landmark: edge.landmark ?? sign?.text,
        signColor: sign?.color,
        signLabel: sign?.label,
      })
      segmentDistance = 0
    }
  })
  return steps
}

export function sanityChecks(data: CampusData) {
  const normalRoute = findRoute(data, 'main-gate', 'b204')
  const stepFreeRoute = findRoute(data, 'main-gate', 'b204', true)
  const libraryRoute = findRoute(data, 'main-gate', 'door-library', false, 'Library')
  const restrictedRoute = findRoute({
    ...data,
    graph: {
      ...data.graph,
      edges: [...data.graph.edges, { from: 'main-gate', to: 'b204', distance: 1, accessible: true, stairs: false, lift: false, restricted: true }],
    },
  }, 'main-gate', 'b204')
  const hasValidDistance = (route: FoundRoute | null) => route !== null &&
    route.distance === Math.round(route.nodes.slice(1).reduce((sum, nodeId, index) => {
      const previousId = route.nodes[index]
      const edge = data.graph.edges.find(item =>
        (item.from === previousId && item.to === nodeId) || (item.to === previousId && item.from === nodeId),
      )
      return sum + (edge?.distance ?? 0)
    }, 0))

  return [
    ['route exists', normalRoute !== null],
    ['step-free route exists', stepFreeRoute !== null],
    ['route has instructions', (normalRoute?.steps.length ?? 0) >= 1],
    ['step-free route avoids stairs', !stepFreeRoute?.nodes.includes('stairs-b')],
    ['route ends at requested destination', normalRoute?.nodes.at(-1) === 'b204'],
    ['route distance matches mapped edges', hasValidDistance(normalRoute)],
    ['instructions use the selected destination', libraryRoute?.steps.at(-1)?.text === 'Arrive at Library'],
    ['restricted paths are excluded', restrictedRoute?.distance === normalRoute?.distance],
    ['invalid destinations have no route', findRoute(data, 'main-gate', 'missing-node') === null],
    ['invalid starting points have no route', findRoute(data, 'missing-node', 'b204') === null],
    ['same-point route is handled', findRoute(data, 'main-gate', 'main-gate')?.distance === 0],
  ] as const
}
