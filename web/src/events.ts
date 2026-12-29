export let source: EventSource | undefined

export function openEvents() {
  source = new EventSource('/api/events')
}

export function closeEvents() {
  source?.close()
  source = undefined
}
