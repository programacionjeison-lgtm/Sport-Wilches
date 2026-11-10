import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { useOrders } from '../hooks/useOrders'
import { useAuth } from '../hooks/useAuth'
import { createPaymentLink } from '../services/api'
import { formatCOP } from '../utils/format'

// Checkout estilo prototipo: panel "Datos de Despacho & Pago" con
// etiquetas en MAYÚSCULAS, resumen Subtotal/Envío/Total y botón ámbar.
export default function Checkout() {
  const { items, totalPrice, clearCart, refreshCatalog } = useCart()
  const { addOrder } = useOrders()
  const { token } = useAuth()

  const [form, setForm] = useState({
    nombre: '',
    direccion: '',
    ciudad: '',
    telefono: '',
  })
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderNumber, setOrderNumber] = useState(null)
  const [paymentUrl, setPaymentUrl] = useState(null)
  const [payError, setPayError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // El pedido se envía al backend: allí se verifica el stock de MongoDB
  // y se guarda con estado "Pendiente de pago". Después de crearlo,
  // pedimos a Wompi el enlace de pago para completar la transacción.
  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    setPayError(null)
    setPaymentUrl(null)
    try {
      const order = await addOrder({ items, shipping: form })
      setOrderNumber(order.numero)
      setOrderPlaced(true)
      clearCart()

      // El stock NO se descontó aún: se descuenta cuando Wompi confirma.
      refreshCatalog()

      try {
        const pay = await createPaymentLink(token, order.numero)
        setPaymentUrl(pay.paymentUrl)
      } catch (payErr) {
        // El pedido ya existe: el cliente puede reintentar el pago desde "Mis pedidos"
        setPayError(payErr.message)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Si el carrito está vacío y no se acaba de confirmar un pedido, no debería estar aquí
  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="card text-center py-14 px-6">
        <div className="text-5xl mb-4" aria-hidden="true">🛒</div>
        <h1 className="display-title text-2xl mb-2">No hay productos para pagar</h1>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Agrega productos a tu carrito primero.
        </p>
        <Link to="/" className="btn-primary">
          Ver productos
        </Link>
      </div>
    )
  }

  // Pantalla de confirmación: el pedido quedó "Pendiente de pago"
  if (orderPlaced) {
    return (
      <div className="card max-w-md mx-auto text-center p-8">
        <span className="badge-pill mx-auto mb-4">🧾 Pedido #{orderNumber}</span>
        <h1 className="display-title text-2xl mb-2">¡Pedido creado!</h1>
        <p className="text-sm mb-1" style={{ color: 'var(--text-dim)' }}>
          Tu pedido quedó registrado en la tienda.
        </p>
        <p
          className="text-sm rounded-xl px-3 py-2.5 mb-6 border"
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: 'var(--border)',
            color: 'var(--accent)',
          }}
        >
          Estado: <strong>Pendiente de pago</strong> — el stock se confirma cuando completes el pago
        </p>

        {payError && (
          <p
            className="text-sm rounded-xl px-3 py-2.5 mb-4 border"
            style={{
              backgroundColor: 'rgba(239,68,68,0.1)',
              borderColor: 'rgba(239,68,68,0.4)',
              color: '#f87171',
            }}
          >
            No pudimos abrir la pasarela: {payError}
          </p>
        )}

        {paymentUrl ? (
          <a href={paymentUrl} target="_blank" rel="noreferrer" className="btn-primary w-full">
            💳 Ir a pagar en la pasarela
          </a>
        ) : (
          <p className="text-sm mb-4" style={{ color: 'var(--text-dim)' }}>
            Puedes reintentar el pago desde "Mis pedidos".
          </p>
        )}

        <div className="mt-4 flex flex-col gap-2">
          <Link to="/pedidos" className="text-sm font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
            Ver mis pedidos
          </Link>
          <Link to="/" className="text-sm font-semibold hover:underline" style={{ color: 'var(--text-dim)' }}>
            Volver al catálogo
          </Link>
        </div>
      </div>
    )
  }

  // Formulario de checkout
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Datos de Despacho & Pago */}
      <div className="card p-6">
        <h1 className="display-title text-xl mb-5">Datos de Despacho & Pago</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          <div>
            <label className="label-sw" htmlFor="nombre">Nombre Completo *</label>
            <input
              id="nombre"
              type="text"
              name="nombre"
              required
              placeholder="Ej: Carlos Wilches"
              value={form.nombre}
              onChange={handleChange}
              className="input-sw"
            />
          </div>

          <div>
            <label className="label-sw" htmlFor="telefono">Teléfono Móvil (WhatsApp) *</label>
            <input
              id="telefono"
              type="tel"
              name="telefono"
              required
              placeholder="Ej: 310 987 6543"
              value={form.telefono}
              onChange={handleChange}
              className="input-sw"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-sw" htmlFor="ciudad">Ciudad / Municipio *</label>
              <input
                id="ciudad"
                type="text"
                name="ciudad"
                required
                placeholder="Ej: Barrancabermeja"
                value={form.ciudad}
                onChange={handleChange}
                className="input-sw"
              />
            </div>
            <div>
              <label className="label-sw" htmlFor="direccion">Dirección de Entrega *</label>
              <input
                id="direccion"
                type="text"
                name="direccion"
                required
                placeholder="Ej: Cra 15 # 45-30"
                value={form.direccion}
                onChange={handleChange}
                className="input-sw"
              />
            </div>
          </div>

          {/* Método de pago: la tienda procesa con la pasarela Wompi */}
          <div
            className="rounded-xl px-4 py-3 border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <p className="label-sw !mb-1">Método de Pago</p>
            <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
              🔒 Pago seguro con la pasarela <strong style={{ color: 'var(--accent)' }}>Wompi</strong>:
              tarjeta, PSE, Nequi y más. El stock se reserva al confirmar tu pago
            </p>
          </div>

          {error && (
            <p
              className="text-sm rounded-xl px-3 py-2.5 border"
              style={{
                backgroundColor: 'rgba(239,68,68,0.1)',
                borderColor: 'rgba(239,68,68,0.4)',
                color: '#f87171',
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-1"
          >
            {submitting ? 'Confirmando pedido...' : 'Confirmar y Despachar Pedido →'}
          </button>
        </form>
      </div>

      {/* Resumen del pedido */}
      <div className="card p-6 h-fit">
        <h2 className="display-title text-lg mb-5">Resumen del Pedido</h2>
        <div className="flex flex-col gap-3 mb-4">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3 text-sm">
              <img
                src={item.thumbnail}
                alt={item.title}
                className="w-10 h-10 object-cover rounded-lg"
                style={{ backgroundColor: 'var(--surface-2)' }}
              />
              <span className="flex-1 line-clamp-1">
                {item.title} × {item.quantity}
              </span>
              <span className="font-bold">{formatCOP(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-dim)' }}>Subtotal</span>
            <span className="font-semibold">{formatCOP(totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-dim)' }}>Envío</span>
            <span className="font-black uppercase tracking-wide" style={{ color: 'var(--stock-ok)' }}>
              GRATIS 🚚
            </span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="font-bold">Total a Pagar:</span>
            <span className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
              {formatCOP(totalPrice)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
