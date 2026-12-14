import { formatCOP } from '../utils/format'

// Color semántico para cada estado del cronograma de envío.
// Mantengo la misma paleta que la lista de pedidos para coherencia visual.
const COLORES_EVENTO = {
  'Pedido recibido': 'bg-amber-100 text-amber-700 border-amber-200',
  Pagado: 'bg-green-100 text-green-700 border-green-200',
  'En proceso': 'bg-blue-100 text-blue-700 border-blue-200',
  Enviado: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'En tránsito': 'bg-purple-100 text-purple-700 border-purple-200',
  Entregado: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Cancelado: 'bg-red-100 text-red-700 border-red-200',
  Excepción: 'bg-rose-100 text-rose-700 border-rose-200',
}

export default function TrackingTimeline({ events }) {
  if (!events || events.length === 0) {
    return null
  }

  // Los eventos van del más reciente (arriba) al más antiguo (abajo)
  const ordered = [...events].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
  const ultimo = ordered[0]

  return (
    <div className="space-y-6">
      {/* Estado actual (resumen destacado) */}
      <div
        className="rounded-xl border p-4 flex items-start gap-3"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--surface-2)',
        }}
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-black text-xl"
          style={{ backgroundColor: COLORES_EVENTO[ultimo.estado]?.split(' ')[0] || 'bg-gray-100', color: 'var(--text)' }}>
          {ultimo.estado === 'Entregado' ? '✅' : '📦'}
        </div>
        <div className="flex-1">
          <p className="font-semibold" style={{ color: 'var(--text)' }}>
            Estado actual: <span style={{ color: 'var(--accent)', textTransform: 'capitalize' }}>{ultimo.estado}</span>
          </p>
          {ultimo.descripcion && (
            <p className="text-sm" style={{ color: 'var(--text-dim)' }}>{ultimo.descripcion}</p>
          )}
          {ultimo.ubicacion && (
            <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
              📍 {ultimo.ubicacion} · {new Date(ultimo.fecha).toLocaleString('es-CO', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          )}
        </div>
      </div>

      {/* Línea de tiempo completa */}
      <div className="relative space-y-6">
        <div className="absolute left-3 top-3 bottom-3 w-px" style={{ backgroundColor: 'var(--border)' }} />

        {ordered.map((evento, index) => {
          const esUltimo = index === 0
          const esPrimero = index === ordered.length - 1
          const colorClase = COLORES_EVENTO[evento.estado] || 'bg-gray-100 text-gray-700 border-gray-200'
          const [fondo, texto, borde] = colorClase.split(' ')

          return (
            <div key={evento.fecha + index} className="relative pl-10">
              {/* Punto del evento */}
              <div
                className="absolute left-[calc(100%-10px)] top-2 w-3 h-3 rounded-full border-2"
                style={{
                  backgroundColor: esUltimo ? 'var(--accent)' : 'var(--surface-2)',
                  borderColor: esUltimo ? 'var(--accent)' : 'var(--border)',
                }}
              />

              {/* Línea vertical que conecta (solo entre eventos, no en los extremos) */}
              {!esPrimero && (
                <div
                  className="absolute left-[calc(100%-10px)] top-[26px] bottom-[26px] w-px"
                  style={{ backgroundColor: 'var(--border)' }}
                />
              )}

              <div className="flex flex-col gap-1">
                <span
                  className={`text-xs font-bold px-2 py-1 rounded-full ${fondo} ${texto} ${borde}`}
                >
                  {evento.estado}
                </span>
                {evento.descripcion && (
                  <p className="text-sm" style={{ color: 'var(--text)' }}>{evento.descripcion}</p>
                )}
                <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                  {evento.ubicacion ? evento.ubicacion + ' · ' : ''}
                  {new Date(evento.fecha).toLocaleString('es-CO', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
