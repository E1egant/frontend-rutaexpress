import { useApi } from '../api/useApi'

interface KpiReport {
  byStatus: Record<string, number>
  totalEvents: number
  activeByStatus?: Record<string, number>
}

interface HourlyBucket {
  hour: string
  created: number
  delivered: number
  total: number
}

interface LeadTime {
  averageSeconds: number
  count: number
}

const REFRESH_MS = 5000

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`
  return `${(seconds / 3600).toFixed(1)} h`
}

function StatusTable({ title, values }: { title: string; values: Record<string, number> }) {
  const entries = Object.entries(values)
  const max = Math.max(1, ...entries.map(([, v]) => v))
  return (
    <div className="card">
      <h3>{title}</h3>
      {entries.length === 0 && <p>Sin datos.</p>}
      <table>
        <tbody>
          {entries.map(([status, count]) => (
            <tr key={status}>
              <td>{status}</td>
              <td>{count}</td>
              <td style={{ width: '50%' }}>
                <div style={{ background: '#0b5fff', height: '10px', width: `${(count / max) * 100}%`, borderRadius: '4px' }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Reports() {
  const { data, error, loading } = useApi<KpiReport>('/api/reports/kpis?range=24', REFRESH_MS)
  const hourly = useApi<HourlyBucket[]>('/api/reports/hourly?range=24', REFRESH_MS)
  const leadtime = useApi<LeadTime>('/api/reports/leadtime?range=24', REFRESH_MS)

  return (
    <>
      <h2>Reportería</h2>
      <p>Últimas 24 horas. Se actualiza cada {REFRESH_MS / 1000} segundos desde los eventos de Kafka.</p>
      {loading && <p>Cargando…</p>}
      {error && <p className="error">{error}</p>}
      {data && (
        <>
          <div className="card">
            <p>Total de eventos: <strong>{data.totalEvents}</strong></p>
            <p>
              Lead time promedio:{' '}
              <strong>{leadtime.data?.count ? formatDuration(leadtime.data.averageSeconds) : '—'}</strong>
              {' '}({leadtime.data?.count ?? 0} entregas)
            </p>
          </div>
          <StatusTable title="Envíos activos por estado" values={data.activeByStatus ?? {}} />
          <StatusTable title="Eventos por estado" values={data.byStatus} />
          <div className="card">
            <h3>Envíos por hora</h3>
            <table>
              <thead>
                <tr><th>Hora</th><th>Creados</th><th>Entregados</th><th>Eventos</th></tr>
              </thead>
              <tbody>
                {(hourly.data ?? []).map((b) => (
                  <tr key={b.hour}>
                    <td>{new Date(b.hour).toLocaleString()}</td>
                    <td>{b.created}</td><td>{b.delivered}</td><td>{b.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
