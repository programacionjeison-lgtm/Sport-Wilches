import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useOrders } from '../hooks/useOrders'
import { useAuth } from '../hooks/useAuth'
import { verifyPayment, requestDevolution } from '../services/api'
import { formatCOP } from '../utils/format'

// Cada estado del pedido tiene su "color semántico". Los chips llevan
// fondo propio claro, así que funcionan igual en tema oscuro y claro.
const COLORES_ESTADO = {
  'Pendiente de pago': 'bg-amber-100 text-amber-700',
  'Pagado': 'bg-green-100 text-green-700',
  'En proceso': 'bg-blue-100 text-blue-700',
  'Enviado': 'bg-indigo-100 text-indigo-700',
  'En tránsito': 'bg-purple-100 text-purple-700',
  'Entregado': 'bg-emerald-100 text-emerald-700',
  'Cancelado': 'bg-red-100 text-red-700',
  'Devolución solicitada': 'bg-violet-100 text-violet-700',
}

// Estados desde los cuales el cliente puede pedir devolución
const DEVOLUBLES = ['Pagado', 'En proceso', 'Enviado', 'Entregado']

export default function Orders() {
  const { userOrders, error, reload } = useOrders()
  const { token } = useAuth()
  const [verificando, setVerificando] = useState(null) // número que se está verificando
  const [aviso, setAviso] = useState(null)
  // Devolución (postventa): qué pedido tiene el formulario abierto y su motivo
  const [devolucionAbierta, setDevolucionAbierta] = useState(null) // _id del pedido
  const [motivoDevolucion, setMotivoDevolucion] = useState('')
  const [solicitando, setSolicitando] = useState(false)

  // Envía la solicitud de devolución al backend con el motivo escrito
  async function enviarDevolucion(order) {
    setSolicitando(true)
    setAviso(null)
    try {
      const result = await requestDevolution(token, order.id, motivoDevolucion)
      setAviso(`Pedido #${order.numero}: ${result.message}`)
      setDevolucionAbierta(null)
      setMotivoDevolucion('')
      reload()
    } catch (err) {
      setAviso(`Pedido #${order.numero}: ${err.message}`)
    } finally {
      setSolicitando(false)
    }
  }

  // Pregunta al backend (que a su vez pregunta a Wompi) si el pedido ya
  // tiene una transacción aprobada; si sí, el pedido pasa a "Pagado".
  async function confirmarPago(numero) {
    setVerificando(numero)
    setAviso(null)
    try {
      const result = await verifyPayment(token, numero)
      setAviso(`Pedido #${numero}: ${result.message}`)
      reload() // la lista se re-descarga con el estado actualizado
    } catch (err) {
      setAviso(`Pedido #${numero}: ${err.message}`)
    } finally {
      setVerificando(null)
    }
  }

  if (error) {
    return (
      <div className="card text-center py-14 px-6">
        <h1 className="display-title text-2xl mb-2">No pudimos cargar tus pedidos</h1>
        <p className="mb-6" style={{ color: '#f87171' }}>{error}</p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  if (userOrders.length === 0) {
    return (
      <div className="card text-center py-14 px-6">
        <div className="text-5xl mb-4" aria-hidden="true">📦</div>
        <h1 className="display-title text-2xl mb-2">No tienes pedidos todavía</h1>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Cuando completes una compra, tus pedidos aparecerán aquí.
        </p>
        <Link to="/" className="btn-primary">
          Ver productos
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
        <h1 className="display-title text-2xl sm:text-3xl">
          Mis <span style={{ color: 'var(--accent)' }}>Pedidos</span>
        </h1>
        <span className="badge-pill">
          🧾 {userOrders.length} {userOrders.length === 1 ? 'pedido' : 'pedidos'}
        </span>
      </div>

      {aviso && (
        <p
          className="text-sm rounded-xl px-3 py-2.5 mb-4 border"
          style={{
            backgroundColor: 'rgba(251,191,36,0.08)',
            borderColor: 'rgba(251,191,36,0.4)',
            color: 'var(--accent)',
          }}
        >
          {aviso}
        </p>
      )}

      <div className="flex flex-col gap-4">
        {userOrders.map((order) => {
          const date = new Date(order.fecha).toLocaleDateString('es-CO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })

          return (
            <div key={order.numero} className="card p-4">
              <div
                className="flex flex-wrap justify-between gap-2 items-center border-b pb-3 mb-3"
                style={{ borderColor: 'var(--border)' }}
              >
                <div>
                  <p className="font-black">
                    Pedido <span style={{ color: 'var(--accent)' }}>#{order.numero}</span>
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-dim)' }}>{date}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs" style={{ color: 'var(--text-dim)' }}>Estado</p>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${COLORES_ESTADO[order.estado] || 'bg-gray-100 text-gray-700'}`}
                  >
                    {order.estado}
                  </span>
                  {order.tracking?.numeroGuia && (
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                      🚚 Con guía
                    </span>
                  )}
                  <Link
                    to={`/pedido/${order.numero}/tracking`}
                    className="block ml-auto mt-2 text-xs font-bold btn-ghost !py-1.5 !px-3"
                    style={{ color: 'var(--accent)' }}
                  >
                    📍 Ver tracking
                  </Link>
                  {order.estado === 'Pendiente de pago' && (
                    <button
                      onClick={() => confirmarPago(order.numero)}
                      disabled={verificando === order.numero}
                      className="block ml-auto mt-2 text-xs font-bold btn-ghost !py-1.5 !px-3 disabled:opacity-50"
                      style={{ color: 'var(--accent)' }}
                    >
                      {verificando === order.numero
                        ? 'Confirmando con la pasarela...'
                        : '💳 Ya pagué — confirmar pago'}
                    </button>
                  )}
                  {DEVOLUBLES.includes(order.estado) && (
                    <button
                      onClick={() => {
                        setDevolucionAbierta(order.id)
                        setMotivoDevolucion('')
                        setAviso(null)
                      }}
                      className="block ml-auto mt-2 text-xs font-bold btn-ghost !py-1.5 !px-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      ↺ Solicitar devolución
                    </button>
                  )}
                </div>
              </div>

              {/* Formulario de devolución (postventa): motivo obligatorio */}
              {devolucionAbierta === order.id && (
                <div
                  className="rounded-xl border p-3 mb-3"
                  style={{ borderColor: 'var(--accent)', backgroundColor: 'rgba(251,191,36,0.06)' }}
                >
                  <label
                    htmlFor={`motivo-${order.id}`}
                    className="label-sw !mb-2"
                  >
                    Motivo de la devolución · Pedido #{order.numero}
                  </label>
                  <textarea
                    id={`motivo-${order.id}`}
                    value={motivoDevolucion}
                    onChange={(e) => setMotivoDevolucion(e.target.value)}
                    rows={3}
                    maxLength={300}
                    placeholder="Explica por qué deseas devolver este pedido (mínimo 10 caracteres)..."
                    className="w-full rounded-lg px-3 py-2 text-sm resize-none"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      color: 'var(--text)',
                      border: '1px solid var(--border)',
                    }}
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => enviarDevolucion(order)}
                      disabled={solicitando || motivoDevolucion.trim().length < 10}
                      className="text-xs font-bold btn-primary !py-2 !px-4 disabled:opacity-50"
                    >
                      {solicitando ? 'Enviando solicitud...' : 'Enviar solicitud ↺'}
                    </button>
                    <button
                      onClick={() => setDevolucionAbierta(null)}
                      disabled={solicitando}
                      className="text-xs font-bold btn-ghost !py-2 !px-4 disabled:opacity-50"
                      style={{ color: 'var(--text-dim)' }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 mb-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 text-sm">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-10 h-10 object-cover rounded-lg"
                      style={{ backgroundColor: 'var(--surface-2)' }}
                    />
                    <span className="flex-1">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-bold">
                      {formatCOP(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="border-t pt-3 flex justify-between items-center"
                style={{ borderColor: 'var(--border)' }}
              >
                <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                  Enviado a: {order.shipping.direccion}, {order.shipping.ciudad}
                </p>
                <p className="text-lg font-black" style={{ color: 'var(--accent)' }}>
                  Total: {formatCOP(order.total)}
                </p>
              </div>

              {/* Postventa: evidencia de la devolución solicitada */}
              {order.estado === 'Devolución solicitada' && order.devolucion?.motivo && (
                <p
                  className="text-xs rounded-lg px-3 py-2 mt-3 border"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text-dim)',
                  }}
                >
                  ↺ Devolución en trámite — motivo: "{order.devolucion.motivo}"
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
