import { describe, expect, it } from 'vitest'
import { mockApi } from './mockApi'

interface Shipment {
  id: number
  trackingNumber: string
  status: string
  recipient: { name: string }
}

interface AuditEntry {
  shipmentId: number
  status: string
  previousStatus: string | null
}

describe('mockApi', () => {
  it('lista envíos y catálogo', async () => {
    const shipments = await mockApi<Shipment[]>('/api/shipments')
    const services = await mockApi<{ name: string }[]>('/api/catalog/services')
    const fleet = await mockApi<{ vehicleType: string }[]>('/api/catalog/fleet')

    expect(shipments.length).toBeGreaterThan(0)
    expect(services.length).toBeGreaterThan(0)
    expect(fleet.length).toBeGreaterThan(0)
  })

  it('crea un envío y registra el evento de auditoría', async () => {
    const created = await mockApi<Shipment>('/api/shipments', {
      method: 'POST',
      body: JSON.stringify({
        origin: 'Santiago',
        destination: 'Talca',
        recipient: { name: 'Test', phone: '1', email: 't@example.com', address: 'Calle 1' },
        packageInfo: { weightKg: 1, volumeM3: 0, description: '' },
      }),
    })
    expect(created.status).toBe('CREATED')
    expect(created.trackingNumber).toMatch(/^RX-2026-/)

    const events = await mockApi<AuditEntry[]>('/api/audit?shipmentId=' + created.id)
    expect(events[0]).toMatchObject({ shipmentId: created.id, status: 'CREATED', previousStatus: null })
  })

  it('cambia el estado de un envío', async () => {
    const updated = await mockApi<Shipment>('/api/shipments/2/status', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'ASSIGNED' }),
    })
    expect(updated.status).toBe('ASSIGNED')

    const events = await mockApi<AuditEntry[]>('/api/audit?shipmentId=2')
    expect(events[0]).toMatchObject({ status: 'ASSIGNED', previousStatus: 'CREATED' })
  })

  it('devuelve reportes y auditoría filtrada', async () => {
    const kpis = await mockApi<{ totalEvents: number; activeByStatus: Record<string, number> }>('/api/reports/kpis?range=24')
    const hourly = await mockApi<unknown[]>('/api/reports/hourly?range=24')
    const leadtime = await mockApi<{ count: number }>('/api/reports/leadtime?range=24')
    const demand = await mockApi<{ serviceType: string; requestCount: number }[]>(
      '/api/reports/service-demand?range=24',
    )
    const audit = await mockApi<AuditEntry[]>('/api/audit?status=DELIVERED')

    expect(kpis.totalEvents).toBeGreaterThan(0)
    expect(kpis.activeByStatus).toHaveProperty('CREATED')
    expect(hourly.length).toBeGreaterThan(0)
    expect(leadtime.count).toBeGreaterThan(0)
    expect(demand.length).toBeGreaterThan(0)
    expect(demand.every((item, i) => i === 0 || demand[i - 1].requestCount >= item.requestCount)).toBe(true)
    expect(demand.some((item) => item.serviceType === 'Express')).toBe(true)
    expect(audit.every((e) => e.status === 'DELIVERED')).toBe(true)
  })

  it('falla con una ruta desconocida', async () => {
    await expect(mockApi('/api/no-existe')).rejects.toThrow('ruta no implementada')
  })
})
