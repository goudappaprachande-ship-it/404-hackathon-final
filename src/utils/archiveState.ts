const VISITED_KEY = 'lost-archive-visited'
const RETURN_KEY = 'lost-archive-returning'

export type ArchiveRecordId = 'workshop' | 'derry' | 'guestbook' | '404'

export function getVisitedRecords(): ArchiveRecordId[] {
  try {
    const raw = localStorage.getItem(VISITED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function markRecordVisited(id: ArchiveRecordId): void {
  try {
    const current = getVisitedRecords()
    if (!current.includes(id)) {
      localStorage.setItem(VISITED_KEY, JSON.stringify([...current, id]))
    }
  } catch {
    // Ignore storage errors
  }
}

export function checkAndMarkReturning(): boolean {
  try {
    const returning = localStorage.getItem(RETURN_KEY) === '1'
    localStorage.setItem(RETURN_KEY, '1')
    return returning
  } catch {
    return false
  }
}
