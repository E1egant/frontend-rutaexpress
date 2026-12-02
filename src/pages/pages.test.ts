import { describe, expect, it, vi } from 'vitest'
import { auditPath } from './Audit'
import { formatDuration } from './Reports'

vi.mock('../auth/msalConfig', () => ({ apiScopes: [], msalInstance: {} }))

describe('auditoría y reportería', () => {
  it('arma la consulta solo con los filtros informados', () => {
    expect(auditPath({ shipmentId: '', actor: '' })).toBe('/api/audit')
    expect(auditPath({ shipmentId: '7', actor: 'ana', status: '' })).toBe('/api/audit?shipmentId=7&actor=ana')
  })

  it('formatea el lead time', () => {
    expect(formatDuration(42)).toBe('42 s')
    expect(formatDuration(600)).toBe('10 min')
    expect(formatDuration(5400)).toBe('1.5 h')
  })
})
