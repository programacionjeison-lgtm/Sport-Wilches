import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAllOrdersAdmin, updateOrderTrackingAdmin } from '../services/api'
import { formatCOP } from '../utils/format'

const ESTADOS_PEDIDO = [
  'Pendiente de pago',
  'Pagado',
  'En proceso',
  'Enviado',
  'En tránsito',
  'Entregado',
  'Cancelado',
]

const COLORES_ESTADO = {
  'Pendiente de pago': 'bg-amber-100 text-amber-700',
  Pagado: 'bg-green-100 text-green-700',
  'En proceso': 'bg-blue-100 text-blue-700',
  Enviado: 'bg-indigo-100 text-indigo-700',
  'En tránsito': 'bg-purple-100 text-purple-700',
  Entregado: 'bg-emerald-100 text-emerald-700',
  Cancelado: 'bg-red-100 text-red-700',
  'Devolución solicitada': 'bg-purple-100 text-purple-700',
}

export default function AdminOrders() {
  const { user, token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Formulario de actualizar tracking
  const [editingOrder, setEditingOrder] = useState(null) // id del pedido en edición
  const [formData, setFormData] = useState({
    transportista: '',
    numeroGuia: '',
    fechaEstimada: '',
    urlGuia: '',
    eventoEstado: '',
    eventoDescripcion: '',
    eventoUbicacion: '',
  })
  const [saving, setSaving] = useState(false)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    if (!user || !token) return
    setLoading(true)
    getAllOrdersAdmin(token)
      .then((data) => {
        setOrders(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [user, token])

  if (error) {
    return (
      <div className="card text-center py-14 px-6">
        <h1 className="display-title text-2xl mb-2">No se pudieron cargar los pedidos</h1>
        <p className="mb-6" style={{ color: '#f87171' }}>{error}</p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="card text-center py-14 px-6">
        <div className="text-5xl mb-4" aria-hidden="true">📦</div>
        <h1 className="display-title text-2xl mb-2">Cargando pedidos</h1>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Espéranos un momento mientras obtenemos la información de todos los pedidos.
        </p>
      </div>
    )
  }

  const soloAdmin = user && user.rol === 'admin'
  if (!soloAdmin) {
    return (
      <div className="card text-center py-14 px-6">
        <h1 className="display-title text-2xl mb-2">Acceso restringido</h1>
        <p className="mb-6" style={{ color: '#f87171' }}>
          Solo el administrador puede acceder a esta sección.
        </p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  // Abre el formulario de tracking para un pedido
  function abrirEdicion(order) {
    setEditingOrder(order.id)
    setFormData({
      transportista: order.tracking?.transportista || '',
      numeroGuia: order.tracking?.numeroGuia || '',
      fechaEstimada: order.tracking?.fechaEstimada
        ? new Date(order.tracking.fechaEstimada).toISOString().split('T')[0]
        : '',
      urlGuia: order.tracking?.urlGuia || '',
      eventoEstado: '',
      eventoDescripcion: '',
      eventoUbicacion: '',
    })
    setAviso(null)
  }

  function cerrarEdicion() {
    setEditingOrder(null)
    setFormData({
      transportista: '',
      numeroGuia: '',
      fechaEstimada: '',
      urlGuia: '',
      eventoEstado: '',
      eventoDescripcion: '',
      eventoUbicacion: '',
    })
  }

  // Cambia un campo del formulario
  function cambiarCampo(campo, valor) {
    setFormData((prev) => ({ ...prev, [campo]: valor }))
  }

  // Guarda el tracking del pedido con timeout de 15 segundos
  // (dado tiempo para que Render plan gratuito despierte si está dormido)
  async function guardarTracking() {
    setSaving(true)
    setAviso(null)

    // Crear AbortController para cancelar la petición si tarda más de 15s
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000)

    try {
      const data = {
        transportista: formData.transportista || undefined,
        numeroGuia: formData.numeroGuia || undefined,
        fechaEstimada: formData.fechaEstimada || undefined,
        urlGuia: formData.urlGuia || undefined,
      }

      const evento =
        formData.eventoEstado || formData.eventoDescripcion || formData.eventoUbicacion
          ? {
              estado: formData.eventoEstado || undefined,
              descripcion: formData.eventoDescripcion || '',
              ubicacion: formData.eventoUbicacion || '',
            }
          : undefined

      if (evento) data.evento = evento

      const result = await updateOrderTrackingAdmin(token, editingOrder, data, controller.signal)
      clearTimeout(timeoutId)
      setAviso(`✅ ${result.message}`)
      // Refrescar la lista con los datos actualizados
      const updated = orders.map((o) =>
        o.id === editingOrder
          ? {
              ...o,
              estado: result.estado,
              tracking: result.tracking,
            }
          : o
      )
      setOrders(updated)
      cerrarEdicion()
    } catch (err) {
      clearTimeout(timeoutId)
      if (err.name === 'AbortError') {
        setAviso(
          '⚠️ El servidor tardó demasiado en responder (puede estar despertando). Intenta de nuevo.'
        )
      } else if (err.message.includes('Failed to fetch') || err.message.includes('network')) {
        setAviso('❌ Error de conexión con el servidor. Verifica tu internet e intenta de nuevo.')
      } else {
        setAviso(`❌ ${err.message}`)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="display-title text-2xl sm:text-3xl">
            Panel de Administración <span style={{ color: 'var(--accent)' }}>Pedidos</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
            Gestión de envíos y seguimiento de todos los pedidos de Sport-Wilches
          </p>
        </div>
        <Link
          to="/pedidos"
          className="btn-ghost !py-2.5 !px-4 text-sm"
          style={{ color: 'var(--accent)' }}
        >
          ← Volver a mis pedidos
        </Link>
      </div>

      {aviso && (
        <p
          className="text-sm rounded-xl px-3 py-2.5 mb-4 border"
          style={{
            backgroundColor: 'rgba(34,197,94,0.08)',
            borderColor: 'rgba(34,197,94,0.4)',
            color: 'var(--accent)',
          }}
        >
          {aviso}
        </p>
      )}

      {/* Tabla de pedidos */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
              <th className="pb-3 text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
                N.º Pedido
              </th>
              <th className="pb-3 text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
                Cliente
              </th>
              <th className="pb-3 text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
                Estado
              </th>
              <th className="pb-3 text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
                Tracking
              </th>
              <th className="pb-3 text-xs font-bold text-uppercase text-right" style={{ color: 'var(--text-dim)' }}>
                Total
              </th>
              <th className="pb-3 text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
                Fecha
              </th>
              <th className="pb-3 text-xs font-bold text-uppercase text-right" style={{ color: 'var(--text-dim)' }}>
                Acción
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const date = new Date(order.fecha).toLocaleDateString('es-CO', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })
              const tieneGuia = !!order.tracking?.numeroGuia
              return (
                <tr key={order.id} className="border-b hover:bg-surface-2 transition-colors" style={{ borderColor: 'var(--border)' }}>
                  <td className="py-3">
                    <p className="font-bold">#{order.numero}</p>
                  </td>
                  <td className="py-3">
                    <p className="text-sm" style={{ color: 'var(--text)' }}>{order.userEmail}</p>
                  </td>
                  <td className="py-3">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${
                        COLORES_ESTADO[order.estado] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {order.estado}
                    </span>
                  </td>
                  <td className="py-3">
                    {tieneGuia ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
                          📦 {order.tracking.transportista}
                        </span>
                        <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
                          Guía: {order.tracking.numeroGuia}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
                        Sin guía
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <p className="font-bold" style={{ color: 'var(--text)' }}>
                      {formatCOP(order.total)}
                    </p>
                  </td>
                  <td className="py-3">
                    <p className="text-xs" style={{ color: 'var(--text-dim)' }}>{date}</p>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => abrirEdicion(order)}
                      disabled={saving}
                      className="text-xs font-bold btn-ghost !py-1.5 !px-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      ✏️ Editar tracking
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Formulario de actualizar tracking */}
      {editingOrder && (
        <div
          className="rounded-xl border p-6 mt-8"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--surface-2)',
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-lg" style={{ color: 'var(--text)' }}>
              Actualizar tracking de pedido
            </h2>
            <button
              onClick={cerrarEdicion}
              className="text-sm font-bold"
              style={{ color: 'var(--text-dim)' }}
            >
              Cancelar
            </button>
          </div>

          <p className="text-xs font-bold text-uppercase mb-2" style={{ color: 'var(--text-dim)' }}>
            Pedido #{orders.find((o) => o.id === editingOrder)?.numero}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="col-span-2">
              <label className="label-sw !mb-2" style={{ color: 'var(--text)' }}>
                Transportista
              </label>
              <select
                value={formData.transportista}
                onChange={(e) => cambiarCampo('transportista', e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                }}
              >
                <option value="">Seleccionar transportista</option>
                <option value="Servientrega">Servientrega</option>
                <option value="Coordinadora">Coordinadora</option>
                <option value="Envia">Envia</option>
                <option value="InterRapidísimo">InterRapidísimo</option>
                <option value="Otra">Otra</option>
              </select>
            </div>

            <div>
              <label className="label-sw !mb-2" style={{ color: 'var(--text)' }}>
                Número de guía
              </label>
              <input
                type="text"
                value={formData.numeroGuia}
                onChange={(e) => cambiarCampo('numeroGuia', e.target.value)}
                placeholder="Ej. 123456789"
                className="w-full rounded-lg px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                }}
              />
            </div>

            <div>
              <label className="label-sw !mb-2" style={{ color: 'var(--text)' }}>
                Fecha estimada de entrega
              </label>
              <input
                type="date"
                value={formData.fechaEstimada}
                onChange={(e) => cambiarCampo('fechaEstimada', e.target.value)}
                className="w-full rounded-lg px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                }}
              />
            </div>

            <div className="col-span-2">
              <label className="label-sw !mb-2" style={{ color: 'var(--text)' }}>
                URL de tracking del transportista (opcional)
              </label>
              <input
                type="url"
                value={formData.urlGuia}
                onChange={(e) => cambiarCampo('urlGuia', e.target.value)}
                placeholder="https://www.servientrega.com/..."
                className="w-full rounded-lg px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                }}
              />
            </div>
          </div>

          <div className="mt-6 rounded-xl border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
            <p className="text-xs font-bold text-uppercase mb-3" style={{ color: 'var(--text-dim)' }}>
              Evento del cronograma (opcional)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label-sw !mb-2 block text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
                  Estado
                </label>
                <select
                  value={formData.eventoEstado}
                  onChange={(e) => cambiarCampo('eventoEstado', e.target.value)}
                  className="w-full rounded-lg px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <option value="">Seleccionar estado</option>
                  {ESTADOS_PEDIDO.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="label-sw !mb-2 block text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
                  Descripción
                </label>
                <input
                  type="text"
                  value={formData.eventoDescripcion}
                  onChange={(e) => cambiarCampo('eventoDescripcion', e.target.value)}
                  placeholder="Ej. Paquete despachado desde bodega principal"
                  className="w-full rounded-lg px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    border: '1px solid var(--border)',
                  }}
                />
              </div>
              <div>
                <label className="label-sw !mb-2 block text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
                  Ubicación
                </label>
                <input
                  type="text"
                  value={formData.eventoUbicacion}
                  onChange={(e) => cambiarCampo('eventoUbicacion', e.target.value)}
                  placeholder="Ej. Bogotá"
                  className="w-full rounded-lg px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--surface-2)',
                    color: 'var(--text)',
                    border: '1px solid var(--border)',
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={guardarTracking}
              disabled={saving}
              className="flex-1 font-bold btn-primary !py-3 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
            <button
              onClick={cerrarEdicion}
              className="font-bold btn-ghost !py-3"
              style={{ color: 'var(--text-dim)' }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
