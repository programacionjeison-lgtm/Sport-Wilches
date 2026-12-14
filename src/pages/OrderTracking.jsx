import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrderTracking } from '../services/api'
import { formatCOP } from '../utils/format'
import TrackingTimeline from '../components/TrackingTimeline'

export default function OrderTracking() {
  const { numero } = useParams()
  const [tracking, setTracking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!numero) return
    setLoading(true)
    setError(null)
    getOrderTracking(numero)
      .then((data) => setTracking(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [numero])

  if (loading) {
    return (
      <div className="card text-center py-14 px-6">
        <div className="text-5xl mb-4" aria-hidden="true">📦</div>
        <h1 className="display-title text-2xl mb-2">Buscando tu pedido</h1>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Espéranos un momento mientras consultamos el estado de tu envío.
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card text-center py-14 px-6">
        <h1 className="display-title text-2xl mb-2">No se encontró el pedido</h1>
        <p className="mb-6" style={{ color: '#f87171' }}>{error}</p>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Verifica que el número de pedido esté correcto. Tiene 6 dígitos.
        </p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  const tieneGuia = tracking.tracking?.numeroGuia
  const tieneUrl = tracking.tracking?.urlGuia

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
        <h1 className="display-title text-2xl sm:text-3xl">
          Tracking <span style={{ color: 'var(--accent)' }}>Pedido #{tracking.numero}</span>
        </h1>
        <span
          className={`badge-pill text-xs font-bold px-3 py-1 rounded-full ${
            tracking.estado === 'Entregado'
              ? 'bg-emerald-100 text-emerald-700'
              : tracking.estado === 'Cancelado'
                ? 'bg-red-100 text-red-700'
                : 'bg-amber-100 text-amber-700'
          }`}
        >
          {tracking.estado}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Total
          </p>
          <p className="font-black" style={{ color: 'var(--accent)' }}>
            {formatCOP(tracking.items.reduce((s, i) => s + 0, 0))}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Fecha del pedido
          </p>
          <p className="text-sm" style={{ color: 'var(--text)' }}>
            {new Date(tracking.fecha).toLocaleDateString('es-CO', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Transportista
          </p>
          <p className="text-sm" style={{ color: 'var(--text)' }}>
            {tracking.tracking?.transportista || 'Por asignar'}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            N.º de guía
          </p>
          <p className="text-sm" style={{ color: 'var(--text)' }}>
            {tieneGuia ? tracking.tracking.numeroGuia : '—'}
          </p>
        </div>
      </div>

      {tieneGuia && tieneUrl && (
        <div className="mb-6">
          <a
            href={tieneUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-bold btn-ghost !py-2.5 !px-4"
            style={{ color: 'var(--accent)' }}
          >
            🔗 Ver tracking en el transportista
          </a>
        </div>
      )}

      <div className="card p-4">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-lg">🗺️</span>
          <h2 className="font-bold text-lg" style={{ color: 'var(--text)' }}>
            Cronograma del envío
          </h2>
        </div>
        <TrackingTimeline events={tracking.trackingEvents} />
      </div>

      <div className="card p-4 mt-6">
        <p className="text-xs font-bold text-uppercase mb-2" style={{ color: 'var(--text-dim)' }}>
          Envío a
        </p>
        <p className="text-sm" style={{ color: 'var(--text)' }}>
          {tracking.shipping.direccion}, {tracking.shipping.ciudad}
        </p>
        <p className="text-sm text-sm" style={{ color: 'var(--text-dim)' }}>
          {tracking.shipping.telefono}
        </p>
      </div>

      <div className="mt-6 text-center">
        <Link to="/" className="btn-primary">
          Seguir comprando
        </Link>
      </div>
    </div>
  )
}
