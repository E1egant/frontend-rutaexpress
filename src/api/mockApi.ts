import type { Shipment, ShipmentStatus } from '../pages/Shipments'

interface AuditEntry {
  id: number
  shipmentId: number
  trackingNumber: string | null
  status: string
  previousStatus: string | null
  actor: string | null
  source: string | null
  occurredAt: string
}

interface ServiceType {
  id: number
  name: string
  basePrice: number
  pricePerKm: number
  pricePerKg: number
  estimatedHours: number
}

interface FleetCapacity {
  id: number
  vehicleType: string
  maxWeightKg: number
  maxVolumeM3: number
  status: string
}

interface TopShipment {
  shipmentId: number
  eventCount: number
  firstSeen: string
  lastStatus: string
  lastSeen: string
}

const now = Date.now()
const hoursAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString()

let shipments: Shipment[] = [
  {
    id: 1,
    trackingNumber: 'RX-2026-0001',
    origin: 'Santiago',
    destination: 'Valparaíso',
    serviceType: 'Express',
    status: 'IN_TRANSIT',
    recipient: { name: 'Ana Pérez', phone: '+56 9 1111 1111', email: 'ana@example.com', address: 'Av. Brasil 123' },
    packageInfo: { weightKg: 2.5, volumeM3: 0.02, description: 'Documentos' },
  },
  {
    id: 2,
    trackingNumber: 'RX-2026-0002',
    origin: 'Santiago',
    destination: 'Concepción',
    serviceType: 'Estándar',
    status: 'CREATED',
    recipient: { name: 'Bruno Díaz', phone: '+56 9 2222 2222', email: 'bruno@example.com', address: 'Calle O\'Higgins 456' },
    packageInfo: { weightKg: 1.2, volumeM3: 0.01, description: 'Electrónica' },
  },
  {
    id: 3,
    trackingNumber: 'RX-2026-0003',
    origin: 'Viña del Mar',
    destination: 'Santiago',
    serviceType: 'Express',
    status: 'DELIVERED',
    recipient: { name: 'Carla Soto', phone: '+56 9 3333 3333', email: 'carla@example.com', address: 'Providencia 789' },
    packageInfo: { weightKg: 4, volumeM3: 0.03, description: 'Ropa' },
  },
  {
    id: 4,
    trackingNumber: 'RX-2026-0004',
    origin: 'Santiago',
    destination: 'Rancagua',
    serviceType: 'Económico',
    status: 'DELIVERED',
    recipient: { name: 'Diego Rojas', phone: '+56 9 4444 4444', email: 'diego@example.com', address: 'Av. Independencia 321' },
    packageInfo: { weightKg: 3.1, volumeM3: 0.02, description: 'Libros' },
  },
  {
    id: 5,
    trackingNumber: 'RX-2026-0005',
    origin: 'Santiago',
    destination: 'Talca',
    serviceType: 'Estándar',
    status: 'ASSIGNED',
    recipient: { name: 'Elena Vega', phone: '+56 9 5555 5555', email: 'elena@example.com', address: 'Calle 1 Sur 654' },
    packageInfo: { weightKg: 5, volumeM3: 0.04, description: 'Herramientas' },
  },
  {
    id: 6,
    trackingNumber: 'RX-2026-0006',
    origin: 'Santiago',
    destination: 'Temuco',
    serviceType: 'Express',
    status: 'CANCELLED',
    recipient: { name: 'Felipe Mora', phone: '+56 9 6666 6666', email: 'felipe@example.com', address: 'Av. Alemania 987' },
    packageInfo: { weightKg: 0.8, volumeM3: 0.01, description: 'Accesorios' },
  },
  {
    id: 7,
    trackingNumber: 'RX-2026-0007',
    origin: 'La Serena',
    destination: 'Santiago',
    serviceType: 'Express',
    status: 'PICKED_UP',
    recipient: { name: 'Gabriela Ruiz', phone: '+56 9 7777 7777', email: 'gabriela@example.com', address: 'Av. Matta 147' },
    packageInfo: { weightKg: 1.6, volumeM3: 0.01, description: 'Muestras' },
  },
]

let nextShipmentId = 8
let nextAuditId = 1
let auditEntries: AuditEntry[] = []

function seedEvent(shipmentId: number, status: ShipmentStatus, previousStatus: ShipmentStatus | null, hours: number, actor: string) {
  const shipment = shipments.find((s) => s.id === shipmentId)!
  auditEntries.push({
    id: nextAuditId++,
    shipmentId,
    trackingNumber: shipment.trackingNumber,
    status,
    previousStatus,
    actor,
    source: 'mock',
    occurredAt: hoursAgo(hours),
  })
}

// Historial de ejemplo repartido en las últimas 24 horas para alimentar los gráficos.
seedEvent(1, 'CREATED', null, 23, 'dev@rutaexpress.local')
seedEvent(1, 'ASSIGNED', 'CREATED', 21, 'operador@rutaexpress.local')
seedEvent(1, 'PICKED_UP', 'ASSIGNED', 18, 'bodega@rutaexpress.local')
seedEvent(1, 'IN_TRANSIT', 'PICKED_UP', 14, 'operador@rutaexpress.local')

seedEvent(6, 'CREATED', null, 16, 'cliente@rutaexpress.local')
seedEvent(6, 'CANCELLED', 'CREATED', 15, 'cliente@rutaexpress.local')

seedEvent(3, 'CREATED', null, 12, 'cliente@rutaexpress.local')
seedEvent(3, 'ASSIGNED', 'CREATED', 11, 'operador@rutaexpress.local')
seedEvent(3, 'PICKED_UP', 'ASSIGNED', 9, 'bodega@rutaexpress.local')
seedEvent(3, 'IN_TRANSIT', 'PICKED_UP', 7, 'operador@rutaexpress.local')
seedEvent(3, 'DELIVERED', 'IN_TRANSIT', 3, 'bodega@rutaexpress.local')

seedEvent(4, 'CREATED', null, 10, 'cliente@rutaexpress.local')
seedEvent(4, 'ASSIGNED', 'CREATED', 9, 'operador@rutaexpress.local')
seedEvent(4, 'PICKED_UP', 'ASSIGNED', 7, 'bodega@rutaexpress.local')
seedEvent(4, 'IN_TRANSIT', 'PICKED_UP', 5, 'operador@rutaexpress.local')
seedEvent(4, 'DELIVERED', 'IN_TRANSIT', 2, 'bodega@rutaexpress.local')

seedEvent(7, 'CREATED', null, 8, 'cliente@rutaexpress.local')
seedEvent(7, 'ASSIGNED', 'CREATED', 6, 'operador@rutaexpress.local')
seedEvent(7, 'PICKED_UP', 'ASSIGNED', 3, 'bodega@rutaexpress.local')

seedEvent(5, 'CREATED', null, 6, 'cliente@rutaexpress.local')
seedEvent(5, 'ASSIGNED', 'CREATED', 4, 'operador@rutaexpress.local')

seedEvent(2, 'CREATED', null, 1, 'cliente@rutaexpress.local')

auditEntries.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))

const services: ServiceType[] = [
  { id: 1, name: 'Express', basePrice: 3500, pricePerKm: 450, pricePerKg: 300, estimatedHours: 4 },
  { id: 2, name: 'Estándar', basePrice: 2000, pricePerKm: 250, pricePerKg: 180, estimatedHours: 24 },
  { id: 3, name: 'Económico', basePrice: 1200, pricePerKm: 150, pricePerKg: 100, estimatedHours: 72 },
]

const fleet: FleetCapacity[] = [
  { id: 1, vehicleType: 'Furgón', maxWeightKg: 1200, maxVolumeM3: 8, status: 'AVAILABLE' },
  { id: 2, vehicleType: 'Moto', maxWeightKg: 80, maxVolumeM3: 0.15, status: 'AVAILABLE' },
  { id: 3, vehicleType: 'Camión', maxWeightKg: 5000, maxVolumeM3: 30, status: 'IN_USE' },
]

function registerEvent(
  shipment: Shipment,
  status: ShipmentStatus,
  previousStatus: ShipmentStatus | null,
  actor = 'dev@rutaexpress.local',
): AuditEntry {
  const entry: AuditEntry = {
    id: nextAuditId++,
    shipmentId: shipment.id,
    trackingNumber: shipment.trackingNumber,
    status,
    previousStatus,
    actor,
    source: 'mock',
    occurredAt: new Date().toISOString(),
  }
  auditEntries = [entry, ...auditEntries]
  return entry
}

function cutoff(rangeHours: number): number {
  return Date.now() - Math.max(1, rangeHours) * 3_600_000
}

function eventsInRange(query: URLSearchParams): AuditEntry[] {
  const range = Number(query.get('range') ?? '24')
  const since = cutoff(range)
  return auditEntries.filter((e) => new Date(e.occurredAt).getTime() >= since)
}

function reportData(query: URLSearchParams) {
  const byStatus: Record<string, number> = {}
  const events = eventsInRange(query)
  events.forEach((e) => {
    byStatus[e.status] = (byStatus[e.status] ?? 0) + 1
  })
  const activeByStatus: Record<string, number> = {}
  shipments
    .filter((s) => !['DELIVERED', 'CANCELLED', 'FAILED'].includes(s.status))
    .forEach((s) => {
      activeByStatus[s.status] = (activeByStatus[s.status] ?? 0) + 1
    })
  return { byStatus, activeByStatus, totalEvents: events.length }
}

function hourlyData(query: URLSearchParams) {
  const buckets = new Map<string, { hour: string; created: number; delivered: number; total: number }>()
  eventsInRange(query).forEach((e) => {
    const date = new Date(e.occurredAt)
    date.setMinutes(0, 0, 0)
    const hour = date.toISOString()
    const bucket = buckets.get(hour) ?? { hour, created: 0, delivered: 0, total: 0 }
    if (e.status === 'CREATED') bucket.created += 1
    if (e.status === 'DELIVERED') bucket.delivered += 1
    bucket.total += 1
    buckets.set(hour, bucket)
  })
  return [...buckets.values()].sort((a, b) => a.hour.localeCompare(b.hour))
}

function leadTimeData(query: URLSearchParams) {
  const range = Number(query.get('range') ?? '24')
  const since = cutoff(range)
  const created = new Map<number, number>()
  const delivered = new Map<number, number>()
  auditEntries.forEach((e) => {
    const timestamp = new Date(e.occurredAt).getTime()
    if (e.status === 'CREATED') {
      if (!created.has(e.shipmentId) || timestamp < created.get(e.shipmentId)!) created.set(e.shipmentId, timestamp)
    }
    if (e.status === 'DELIVERED' && timestamp >= since && !delivered.has(e.shipmentId)) {
      delivered.set(e.shipmentId, timestamp)
    }
  })
  let totalSeconds = 0
  let count = 0
  delivered.forEach((end, shipmentId) => {
    const start = created.get(shipmentId)
    if (start !== undefined && end >= start) {
      totalSeconds += (end - start) / 1000
      count += 1
    }
  })
  return { averageSeconds: count === 0 ? 0 : totalSeconds / count, count }
}

function topServicesData(query: URLSearchParams): TopShipment[] {
  const limit = Math.max(1, Number(query.get('limit') ?? '10'))
  const stats = new Map<number, { eventCount: number; firstSeen: string; lastSeen: string; lastStatus: string }>()
  eventsInRange(query).forEach((e) => {
    const current = stats.get(e.shipmentId) ?? {
      eventCount: 0,
      firstSeen: e.occurredAt,
      lastSeen: e.occurredAt,
      lastStatus: e.status,
    }
    current.eventCount += 1
    if (e.occurredAt < current.firstSeen) current.firstSeen = e.occurredAt
    if (e.occurredAt >= current.lastSeen) {
      current.lastSeen = e.occurredAt
      current.lastStatus = e.status
    }
    stats.set(e.shipmentId, current)
  })
  return [...stats.entries()]
    .map(([shipmentId, s]) => ({
      shipmentId,
      eventCount: s.eventCount,
      firstSeen: s.firstSeen,
      lastStatus: s.lastStatus,
      lastSeen: s.lastSeen,
    }))
    .sort((a, b) => b.eventCount - a.eventCount || a.shipmentId - b.shipmentId)
    .slice(0, limit)
}

function serviceDemandData(query: URLSearchParams): { serviceType: string; requestCount: number }[] {
  const counts = new Map<string, number>()
  eventsInRange(query)
    .filter((e) => e.status === 'CREATED')
    .forEach((e) => {
      const shipment = shipments.find((s) => s.id === e.shipmentId)
      const serviceType = shipment?.serviceType?.trim() || 'Estándar'
      counts.set(serviceType, (counts.get(serviceType) ?? 0) + 1)
    })
  return [...counts.entries()]
    .map(([serviceType, requestCount]) => ({ serviceType, requestCount }))
    .sort((a, b) => b.requestCount - a.requestCount || a.serviceType.localeCompare(b.serviceType, 'es'))
}

function handle<T>(method: string, pathname: string, query: URLSearchParams, body: unknown): T {
  if (method === 'GET' && pathname === '/api/shipments') {
    return shipments as T
  }

  if (method === 'POST' && pathname === '/api/shipments') {
    const input = body as Partial<Shipment>
    const shipment: Shipment = {
      id: nextShipmentId++,
      trackingNumber: `RX-2026-${String(nextShipmentId).padStart(4, '0')}`,
      origin: input.origin ?? '',
      destination: input.destination ?? '',
      serviceType: input.serviceType?.trim() || 'Estándar',
      status: 'CREATED',
      recipient: input.recipient ?? { name: '', phone: '', email: '', address: '' },
      packageInfo: input.packageInfo ?? { weightKg: 0, volumeM3: 0, description: '' },
    }
    shipments = [...shipments, shipment]
    registerEvent(shipment, 'CREATED', null)
    return shipment as T
  }

  const statusMatch = pathname.match(/^\/api\/shipments\/(\d+)\/status$/)
  if (method === 'PATCH' && statusMatch) {
    const id = Number(statusMatch[1])
    const shipment = shipments.find((s) => s.id === id)
    if (!shipment) throw new Error('Envío no encontrado')
    const nextStatus = (body as { status: ShipmentStatus }).status
    const previous = shipment.status
    shipment.status = nextStatus
    registerEvent(shipment, nextStatus, previous)
    return shipment as T
  }

  if (method === 'GET' && pathname === '/api/catalog/services') return services as T
  if (method === 'GET' && pathname === '/api/catalog/fleet') return fleet as T

  if (method === 'GET' && pathname === '/api/reports/kpis') return reportData(query) as T
  if (method === 'GET' && pathname === '/api/reports/hourly') return hourlyData(query) as T
  if (method === 'GET' && pathname === '/api/reports/leadtime') return leadTimeData(query) as T
  if (method === 'GET' && pathname === '/api/reports/top-services') return topServicesData(query) as T
  if (method === 'GET' && pathname === '/api/reports/service-demand') return serviceDemandData(query) as T

  if (method === 'GET' && pathname === '/api/audit') {
    const shipmentId = query.get('shipmentId')
    const actor = query.get('actor')
    const status = query.get('status')
    const from = query.get('from')
    const to = query.get('to')
    const result = auditEntries.filter((e) => {
      if (shipmentId && String(e.shipmentId) !== shipmentId) return false
      if (actor && !(e.actor ?? '').toLowerCase().includes(actor.toLowerCase())) return false
      if (status && e.status !== status) return false
      if (from && e.occurredAt < from) return false
      if (to && e.occurredAt > to) return false
      return true
    })
    return result as T
  }

  throw new Error(`Mock API: ruta no implementada ${method} ${pathname}`)
}

export async function mockApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const url = new URL(path, 'http://mock.local')
  const body = typeof init.body === 'string' && init.body ? JSON.parse(init.body) : undefined
  const result = handle<T>(method, url.pathname, url.searchParams, body)
  return structuredClone(result)
}
