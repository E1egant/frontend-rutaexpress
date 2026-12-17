import { describe, expect, it, vi } from 'vitest'
import { auditPath } from './Audit'
import { fillHourly, formatDuration, sortServiceDemand } from './Reports'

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

  it('completa las horas sin eventos con ceros', () => {
    const now = Date.UTC(2026, 11, 17, 12, 15)
    const series = fillHourly(
      [{ hour: '2026-12-17T11:00:00Z', created: 2, delivered: 1, total: 4 }],
      24,
      now,
    )
    expect(series).toHaveLength(24)
    expect(series[23]).toMatchObject({ hour: '2026-12-17T12:00:00.000Z', total: 0 })
    expect(series[22]).toMatchObject({ hour: '2026-12-17T11:00:00.000Z', created: 2, delivered: 1, total: 4 })
  })

  it('ordena los servicios de mayor a menor demanda', () => {
    const items = [
      { serviceType: 'Estándar', requestCount: 2 },
      { serviceType: 'Express', requestCount: 5 },
      { serviceType: 'Económico', requestCount: 2 },
    ]
    expect(sortServiceDemand(items).map((item) => item.serviceType)).toEqual(['Express', 'Económico', 'Estándar'])
    expect(items.map((item) => item.serviceType)).toEqual(['Estándar', 'Express', 'Económico'])
  })
})
