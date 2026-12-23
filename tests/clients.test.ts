import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { forget, listClients, saveRecord } from '../src/core/clients'

describe('local client book', () => {
  const dateOnly = { name: 'Client A', date: '2001-04-11' }
  const full = {
    name: 'Client B',
    date: '1990-11-19',
    time: '09:14',
    place: { name: 'Delhi', zone: 'Asia/Kolkata', latitude: 28.65, longitude: 77.23 },
  }

  let storage = new Map<string, string>()
  beforeEach(() => {
    storage = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('saves date-only entries and updates in place without affecting other clients', () => {
    expect(listClients()).toEqual([])
    const a = saveRecord(dateOnly)
    const b = saveRecord(full)
    expect(listClients()).toEqual([b, a])
    const edited = saveRecord({ ...dateOnly, name: 'Edited' }, a.id)
    expect(listClients()).toEqual([edited, b])
    expect(edited.id).toBe(a.id)
    forget(b.id)
    expect(listClients()).toEqual([edited])
  })

  it('refuses to overwrite a damaged client list', () => {
    storage.set('jyoti.clients.v1', 'bad data')
    expect(() => saveRecord(dateOnly)).toThrow()
    expect(storage.get('jyoti.clients.v1')).toBe('bad data')
  })
})
