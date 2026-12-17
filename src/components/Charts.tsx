export const STATUS_LABELS: Record<string, string> = {
  CREATED: 'Creado',
  ASSIGNED: 'Asignado',
  PICKED_UP: 'Recogido',
  IN_TRANSIT: 'En tránsito',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
  FAILED: 'Fallido',
}

export const STATUS_COLORS: Record<string, string> = {
  CREATED: '#0fa3b1',
  ASSIGNED: '#3b82f6',
  PICKED_UP: '#8b5cf6',
  IN_TRANSIT: '#f59e0b',
  DELIVERED: '#16a34a',
  CANCELLED: '#64748b',
  FAILED: '#dc2626',
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status
}

export function statusColor(status: string): string {
  return STATUS_COLORS[status] ?? '#64748b'
}

export function sortedEntries(values: Record<string, number>): [string, number][] {
  return Object.entries(values).sort((a, b) => b[1] - a[1])
}

export function niceMax(value: number): number {
  if (value <= 0) return 4
  if (value <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(value / 4))
  const step = [1, 2, 3, 4, 5, 6, 8, 10].map((n) => n * pow).find((s) => s >= value / 4) ?? 10 * pow
  return step * 4
}

export function KpiCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="card kpi-card">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {hint && <div className="kpi-hint">{hint}</div>}
    </div>
  )
}

interface BarProps {
  title: string
  subtitle?: string
  values: Record<string, number>
  colorFor: (key: string) => string
  labelFor?: (key: string) => string
}

export function HorizontalBars({ title, subtitle, values, colorFor, labelFor = statusLabel }: BarProps) {
  const entries = sortedEntries(values).filter(([, count]) => count > 0)
  const max = Math.max(1, ...entries.map(([, count]) => count))
  const total = entries.reduce((sum, [, count]) => sum + count, 0)

  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {entries.length === 0 ? (
        <p className="muted">Sin datos en el rango.</p>
      ) : (
        <div className="bar-list">
          {entries.map(([key, count]) => (
            <div key={key}>
              <div className="bar-row-head">
                <span>{labelFor(key)}</span>
                <span>
                  <strong>{count}</strong> <span className="muted">({Math.round((count / total) * 100)}%)</span>
                </span>
              </div>
              <div
                className="bar-track"
                role="progressbar"
                aria-label={labelFor(key)}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={count}
              >
                <div className="bar-fill" style={{ width: `${(count / max) * 100}%`, background: colorFor(key) }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function DonutChart({ title, subtitle, values }: { title: string; subtitle?: string; values: Record<string, number> }) {
  const entries = sortedEntries(values).filter(([, count]) => count > 0)
  const total = entries.reduce((sum, [, count]) => sum + count, 0)

  let offset = 0
  const segments = entries.map(([key, count]) => {
    const percent = (count / total) * 100
    const segment = (
      <circle
        key={key}
        cx="21"
        cy="21"
        r="15.91549430918954"
        fill="transparent"
        stroke={statusColor(key)}
        strokeWidth="6"
        strokeDasharray={`${percent} ${100 - percent}`}
        strokeDashoffset={-offset}
        transform="rotate(-90 21 21)"
      >
        <title>{`${statusLabel(key)}: ${count} (${Math.round(percent)}%)`}</title>
      </circle>
    )
    offset += percent
    return segment
  })

  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {entries.length === 0 ? (
        <p className="muted">Sin datos en el rango.</p>
      ) : (
        <div className="donut-layout">
          <svg
            className="donut-svg"
            viewBox="0 0 42 42"
            role="img"
            aria-label={`${title}: ${entries.map(([key, count]) => `${statusLabel(key)} ${count}`).join(', ')}`}
          >
            <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#eef2f7" strokeWidth="6" />
            {segments}
            <text x="21" y="20.5" textAnchor="middle" fontSize="6" fontWeight="700" fill="#0b1f3a">
              {total}
            </text>
            <text x="21" y="25.5" textAnchor="middle" fontSize="3.2" fill="#5b6b7f">
              eventos
            </text>
          </svg>
          <div className="legend">
            {entries.map(([key, count]) => (
              <div className="legend-row" key={key}>
                <span className="legend-dot" style={{ background: statusColor(key) }} />
                <span>{statusLabel(key)}</span>
                <strong>{count}</strong>
                <span className="muted">{Math.round((count / total) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export interface HourlyPoint {
  hour: string
  created: number
  delivered: number
  total: number
}

function hourLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function HourlyChart({ title, subtitle, data }: { title: string; subtitle?: string; data: HourlyPoint[] }) {
  const buckets = [...data].sort((a, b) => a.hour.localeCompare(b.hour))
  if (buckets.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <p className="muted">Sin datos en el rango.</p>
      </div>
    )
  }

  const width = 760
  const height = 280
  const left = 44
  const right = 16
  const top = 18
  const bottom = 40
  const plotW = width - left - right
  const plotH = height - top - bottom
  const rawMax = Math.max(1, ...buckets.map((b) => Math.max(b.created, b.delivered, b.total)))
  const max = niceMax(rawMax)
  const slot = plotW / buckets.length
  const groupW = Math.min(30, slot * 0.62)
  const barW = Math.max(2, (groupW - 3) / 2)
  const y = (value: number) => top + plotH - (value / max) * plotH
  const tickStep = max / 4
  const labelStep = Math.max(1, Math.ceil(buckets.length / 7))

  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${title}: creados, entregados y total de eventos por hora`}
      >
        {[0, 1, 2, 3, 4].map((i) => {
          const value = tickStep * i
          const yPos = y(value)
          return (
            <g key={i}>
              <line x1={left} x2={width - right} y1={yPos} y2={yPos} stroke="#e2e8f0" strokeWidth="1" />
              <text x={left - 8} y={yPos + 4} textAnchor="end" fontSize="11" fill="#5b6b7f">
                {Math.round(value)}
              </text>
            </g>
          )
        })}

        {buckets.map((b, i) => {
          const center = left + slot * (i + 0.5)
          const xCreated = center - groupW / 2
          const xDelivered = xCreated + barW + 3
          const createdH = (b.created / max) * plotH
          const deliveredH = (b.delivered / max) * plotH
          return (
            <g key={b.hour}>
              <title>{`${hourLabel(b.hour)} · ${b.created} creados · ${b.delivered} entregados · ${b.total} eventos`}</title>
              <rect
                x={xCreated}
                y={top + plotH - createdH}
                width={barW}
                height={createdH}
                rx="2"
                fill="#0fa3b1"
              />
              <rect
                x={xDelivered}
                y={top + plotH - deliveredH}
                width={barW}
                height={deliveredH}
                rx="2"
                fill="#16a34a"
              />
              {i % labelStep === 0 && (
                <text x={center} y={height - 16} textAnchor="middle" fontSize="11" fill="#5b6b7f">
                  {hourLabel(b.hour)}
                </text>
              )}
            </g>
          )
        })}

        <polyline
          points={buckets
            .map((b, i) => `${left + slot * (i + 0.5)},${y(b.total)}`)
            .join(' ')}
          fill="none"
          stroke="#0b1f3a"
          strokeWidth="2"
        />
        {buckets.map((b, i) => (
          <circle
            key={`point-${b.hour}`}
            cx={left + slot * (i + 0.5)}
            cy={y(b.total)}
            r="3"
            fill="#0b1f3a"
          >
            <title>{`${hourLabel(b.hour)} · total ${b.total} eventos`}</title>
          </circle>
        ))}

        <line x1={left} x2={width - right} y1={top + plotH} y2={top + plotH} stroke="#cbd5e1" strokeWidth="1" />
      </svg>
      <div className="chart-legend">
        <span className="legend-key">
          <span className="legend-swatch" style={{ background: '#0fa3b1' }} /> Creados
        </span>
        <span className="legend-key">
          <span className="legend-swatch" style={{ background: '#16a34a' }} /> Entregados
        </span>
        <span className="legend-key">
          <span className="legend-line" /> Total de eventos
        </span>
      </div>
    </div>
  )
}
