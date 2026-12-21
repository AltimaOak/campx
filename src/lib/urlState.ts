export interface UrlState { start: string; dest: string; view: '2d' | '3d'; stepFree: boolean; qr: boolean }

export function readUrlState(defaultStart: string): UrlState {
  return parseUrlState(window.location.search, defaultStart)
}

export function parseUrlState(search: string, defaultStart: string): UrlState {
  const params = new URLSearchParams(search)
  return {
    start: params.get('start') ?? defaultStart,
    dest: params.get('dest') ?? '',
    view: params.get('view') === '3d' ? '3d' : '2d',
    stepFree: params.get('stepfree') === '1',
    qr: params.get('qr') === '1',
  }
}

export function writeUrlState(state: Partial<UrlState>) {
  const params = new URLSearchParams(window.location.search)
  if (state.start) params.set('start', state.start)
  if (state.dest) params.set('dest', state.dest)
  else params.delete('dest')
  if (state.view) params.set('view', state.view)
  if (state.stepFree) params.set('stepfree', '1')
  else params.delete('stepfree')
  if (state.qr) params.set('qr', '1')
  else params.delete('qr')
  const query = params.toString()
  window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
}
