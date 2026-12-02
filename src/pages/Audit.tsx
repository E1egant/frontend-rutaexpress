import { useState, type FormEvent } from 'react'
import { useApi } from '../api/useApi'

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

const STATUSES = ['CREATED', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED', 'FAILED']

export function auditPath(filters: Record<string, string>): string {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return
    params.set(key, key === 'from' || key === 'to' ? new Date(value).toISOString() : value)
  })
  const query = params.toString()
  return query ? `/api/audit?${query}` : '/api/audit'
}

export default function Audit() {
  const [filters, setFilters] = useState({ shipmentId: '', actor: '', status: '', from: '', to: '' })
  const { data, error, loading } = useApi<AuditEntry[]>(auditPath(filters), 5000)
  const set = (key: keyof typeof filters) => (e: { target: { value: string } }) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }))

  return (
    <>
      <h2>Auditoría</h2>
      <form className="card" onSubmit={(e: FormEvent) => e.preventDefault()}>
        <input placeholder="ID de envío" inputMode="numeric" value={filters.shipmentId} onChange={set('shipmentId')} />
        <input placeholder="Usuario" value={filters.actor} onChange={set('actor')} />
        <select aria-label="Estado" value={filters.status} onChange={set('status')}>
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input aria-label="Desde" type="datetime-local" value={filters.from} onChange={set('from')} />
        <input aria-label="Hasta" type="datetime-local" value={filters.to} onChange={set('to')} />
      </form>
      <div className="card">
        {loading && <p>Cargando…</p>}
        {error && <p className="error">{error}</p>}
        <table>
          <thead>
            <tr><th>Envío</th><th>Cambio</th><th>Usuario</th><th>Origen</th><th>Fecha</th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((e) => (
              <tr key={e.id}>
                <td>{e.trackingNumber ?? e.shipmentId}</td>
                <td>{e.previousStatus ? `${e.previousStatus} → ${e.status}` : e.status}</td>
                <td>{e.actor ?? '—'}</td>
                <td>{e.source ?? '—'}</td>
                <td>{new Date(e.occurredAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
