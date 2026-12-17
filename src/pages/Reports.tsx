import { useApi } from '../api/useApi'
import {
  DonutChart,
  HorizontalBars,
  HourlyChart,
  KpiCard,
  statusColor,
  type HourlyPoint,
} from '../components/Charts'

interface KpiReport {
  byStatus: Record<string, number>
  totalEvents: number
  activeByStatus?: Record<string, number>
}

interface LeadTime {
  averageSeconds: number
  count: number
}

export interface ServiceDemand {
  serviceType: string
  requestCount: number
}

const SERVICE_COLORS = ['#0fa3b1', '#3b82f6', '#f59e0b', '#8b5cf6', '#16a34a', '#64748b']

const RANGE_HOURS = 24
const RANGE = `range=${RANGE_HOURS}`
const REFRESH_MS = 5000

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`
  return `${(seconds / 3600).toFixed(1)} h`
}

/** Ordena los servicios de mayor a menor demanda; desempata por nombre. */
export function sortServiceDemand(items: ServiceDemand[]): ServiceDemand[] {
  return [...items].sort(
    (a, b) => b.requestCount - a.requestCount || a.serviceType.localeCompare(b.serviceType, 'es'),
  )
}

/** Completa las horas sin eventos con ceros para que el eje temporal sea continuo. */
export function fillHourly(data: HourlyPoint[], hours = 24, now = Date.now()): HourlyPoint[] {
  const hourKey = (iso: string) => {
    const date = new Date(iso)
    date.setMinutes(0, 0, 0)
    return date.getTime()
  }
  const byHour = new Map<number, HourlyPoint>()
  data.forEach((bucket) => {
    const key = hourKey(bucket.hour)
    const current = byHour.get(key)
    if (current) {
      current.created += bucket.created
      current.delivered += bucket.delivered
      current.total += bucket.total
    } else {
      byHour.set(key, { ...bucket, hour: new Date(key).toISOString() })
    }
  })

  const end = new Date(now)
  end.setMinutes(0, 0, 0)
  const result: HourlyPoint[] = []
  for (let i = hours - 1; i >= 0; i--) {
    const ts = end.getTime() - i * 3_600_000
    result.push(byHour.get(ts) ?? { hour: new Date(ts).toISOString(), created: 0, delivered: 0, total: 0 })
  }
  return result
}

function RankingCard({ items }: { items: ServiceDemand[] }) {
  const ranked = sortServiceDemand(items)
  const max = Math.max(1, ...ranked.map((item) => item.requestCount))
  const total = ranked.reduce((sum, item) => sum + item.requestCount, 0)

  return (
    <div className="card">
      <div className="card-header">
        <h3>Servicios más solicitados</h3>
        <p>
          Servicios del catálogo ordenados de mayor a menor por envíos solicitados en las últimas {RANGE_HOURS}{' '}
          horas.
        </p>
      </div>
      {ranked.length === 0 ? (
        <p className="muted">Sin datos en el rango.</p>
      ) : (
        <ol className="ranking-list">
          {ranked.map((item, index) => (
            <li className="ranking-row" key={item.serviceType}>
              <span className={index === 0 ? 'ranking-pos top' : 'ranking-pos'}>{index + 1}</span>
              <div className="ranking-main">
                <div className="bar-row-head">
                  <span>
                    <strong>{item.serviceType}</strong>{' '}
                    {index === 0 && <span className="badge">Más solicitado</span>}
                  </span>
                  <span>
                    <strong>{item.requestCount}</strong>{' '}
                    <span className="muted">
                      solicitud{item.requestCount === 1 ? '' : 'es'} ({Math.round((item.requestCount / total) * 100)}%)
                    </span>
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(item.requestCount / max) * 100}%`,
                      background: SERVICE_COLORS[index % SERVICE_COLORS.length],
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default function Reports() {
  const kpis = useApi<KpiReport>(`/api/reports/kpis?${RANGE}`, REFRESH_MS)
  const hourly = useApi<HourlyPoint[]>(`/api/reports/hourly?${RANGE}`, REFRESH_MS)
  const leadtime = useApi<LeadTime>(`/api/reports/leadtime?${RANGE}`, REFRESH_MS)
  const serviceDemand = useApi<ServiceDemand[]>(`/api/reports/service-demand?${RANGE}`, REFRESH_MS)

  const activeCount = Object.values(kpis.data?.activeByStatus ?? {}).reduce((sum, count) => sum + count, 0)
  const error = kpis.error ?? hourly.error ?? leadtime.error ?? serviceDemand.error
  const initialLoading = kpis.loading && !kpis.data

  return (
    <>
      <h2>Reportería</h2>
      <p className="muted">
        Últimas {RANGE_HOURS} horas. Se actualiza cada {REFRESH_MS / 1000} segundos desde los eventos de Kafka.
      </p>
      {initialLoading && <p>Cargando.</p>}
      {error && <p className="error">{error}</p>}

      <div className="kpi-grid">
        <KpiCard
          label="Total de eventos"
          value={kpis.data?.totalEvents ?? '—'}
          hint={`En las últimas ${RANGE_HOURS} h`}
        />
        <KpiCard label="Envíos activos" value={kpis.data ? activeCount : '—'} hint="No terminados" />
        <KpiCard
          label="Lead time promedio"
          value={leadtime.data?.count ? formatDuration(leadtime.data.averageSeconds) : '—'}
          hint="CREATED → DELIVERED"
        />
        <KpiCard
          label="Entregas analizadas"
          value={leadtime.data?.count ?? '—'}
          hint="Base del lead time"
        />
      </div>

      <div className="chart-grid">
        <DonutChart
          title="Eventos por estado"
          subtitle="Distribución de los eventos registrados en la ventana."
          values={kpis.data?.byStatus ?? {}}
        />
        <HorizontalBars
          title="Envíos activos por estado"
          subtitle="Carga operativa actual, ordenada de mayor a menor."
          values={kpis.data?.activeByStatus ?? {}}
          colorFor={statusColor}
        />
      </div>

      <HourlyChart
        title="Envíos por hora"
        subtitle="Creados y entregados por hora, con el total de eventos como línea."
        data={hourly.data ? fillHourly(hourly.data, RANGE_HOURS) : []}
      />

      <RankingCard items={serviceDemand.data ?? []} />
    </>
  )
}
