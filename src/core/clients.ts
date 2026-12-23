import { atBirth, calendarDate, type Client } from './birth'

export type RecordEntry = Client & { id: string }
const key = 'jyoti.clients.v1'

export function listClients(): RecordEntry[] {
  const data: RecordEntry[] = JSON.parse(localStorage.getItem(key) || '[]')
  if (!Array.isArray(data)) throw new Error('Invalid client list')
  for (const c of data) {
    if (!c || typeof c.id !== 'string' || typeof c.name !== 'string') throw new Error('Invalid client')
    calendarDate(c.date)
    if (c.time || c.place) atBirth(c)
  }
  return data
}

export function saveRecord(c: Client, existingId?: string) {
  const current = listClients()
  const item = { ...c, id: existingId ?? crypto.randomUUID() }
  localStorage.setItem(key, JSON.stringify([item, ...current.filter((r) => r.id !== item.id)]))
  return item
}

export function forget(id: string) {
  localStorage.setItem(key, JSON.stringify(listClients().filter((c) => c.id !== id)))
}
