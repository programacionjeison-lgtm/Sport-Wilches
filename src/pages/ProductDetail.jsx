import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProduct } from '../services/api'
import { useCart } from '../hooks/useCart'
import { useToast } from '../hooks/useToast'
import { formatCOP } from '../utils/format'

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart, getStock, getRemainingStock } = useCart()
  const showToast = useToast()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)
  const [cantidad, setCantidad] = useState(1)

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch((err) => setError(err.message))
  }, [id])

  // El "loading" ya no se guarda: se calcula a partir de lo que ya sabemos
  const loading = !product && !error

  if (loading) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="h-80 rounded-xl" style={{ backgroundColor: 'var(--surface-2)' }} />
          <div className="space-y-3">
            <div className="h-6 w-1/3 rounded" style={{ backgroundColor: 'var(--surface-2)' }} />
            <div className="h-10 w-3/4 rounded" style={{ backgroundColor: 'var(--surface-2)' }} />
            <div className="h-5 w-1/4 rounded" style={{ backgroundColor: 'var(--surface-2)' }} />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="card p-6 text-center">
        <p style={{ color: '#f87171' }}>{error}</p>
      </div>
    )
  }
  if (!product) return null

  const priceFormatted = formatCOP(product.price)
  const remainingStock = getRemainingStock(product.id)
  const maxedOut = remainingStock === 0
  const sku = `SW-${String(product.id).slice(-3).toUpperCase()}`

  // Rango válido del stepper: entre 1 y lo que queda disponible
  const maxCantidad = Math.max(1, remainingStock)

  // Cantidad a agregar: se limita al stock restante (límite del carrito)
  function agregarAlCarrito() {
    addToCart(product, cantidad)
    // Retroalimentación exigida por la sección "Usabilidad" del prototipado:
    // "Producto agregado correctamente al carrito."
    showToast(`${product.title} agregado correctamente al carrito 🛒`)
  }

  return (
    <div>
      <Link to="/" className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
        ← Volver a productos
      </Link>

      <div className="grid md:grid-cols-2 gap-8 card mt-4 p-5">
        {/* Imagen con badge de categoría y referencia, como el prototipo */}
        <div className="relative rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--surface-2)' }}>
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-full h-80 object-cover"
          />
          <span
            className="absolute top-3 left-3 text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            {product.category}
          </span>
          <span className="badge-sku absolute top-3 right-3">Ref.: {sku}</span>
        </div>

        <div className="flex flex-col">
          <h1 className="display-title text-2xl sm:text-3xl">{product.title}</h1>
          <p className="text-xs font-semibold mt-1" style={{ color: 'var(--text-dim)' }}>
            <span style={{ color: 'var(--text)' }}>Wilches Pro</span>
            {' · '}
            <span style={{ color: 'var(--accent)' }}>{product.category}</span>
            {' · '}Ref. {sku}
          </p>

          <div className="flex items-baseline gap-2 flex-wrap mt-4">
            <p className="text-3xl font-black" style={{ color: 'var(--text)' }}>
              {priceFormatted}
              <span className="text-sm font-bold ml-2" style={{ color: 'var(--text-dim)' }}>
                COP
              </span>
            </p>
            {product.oldPrice && (
              <span
                className="text-sm font-bold px-2 py-1 rounded-lg"
                style={{
                  backgroundColor: 'rgba(251, 191, 36, 0.15)',
                  border: '1px solid var(--accent)',
                  color: 'var(--accent)',
                }}
              >
                Ahorras {formatCOP(product.oldPrice - product.price)}
              </span>
            )}
          </div>
          {product.oldPrice && (
            <p
              className="text-sm font-semibold line-through mt-1"
              style={{ color: 'var(--text-dim)' }}
            >
              Precio de referencia: {formatCOP(product.oldPrice)}
            </p>
          )}

          {/* Disponibilidad, como la fila "Disponibilidad en Bodega" del prototipo */}
          <div
            className="flex items-center justify-between gap-3 flex-wrap rounded-xl px-3 py-2.5 mt-4 border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <p className="text-sm">
              <span
                className="inline-block w-2 h-2 rounded-full mr-2"
                style={{
                  backgroundColor: maxedOut ? '#ef4444' : 'var(--stock-ok)',
                }}
                aria-hidden="true"
              />
              {maxedOut
                ? 'Ya tienes todo el stock disponible en tu carrito 🛒'
                : remainingStock <= 3
                  ? `¡Últimas ${remainingStock} unidades disponibles!`
                  : `${remainingStock} de ${getStock(product.id)} unidades disponibles`}
            </p>
            <span className="badge-sku">SKU: {sku}</span>
          </div>

          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>
            {product.description}
          </p>

          {/* CANTIDAD A COMPRAR (stepper del prototipo) */}
          <div className="mt-auto pt-6">
            <span className="label-sw">Cantidad a comprar:</span>
            <div className="flex items-stretch gap-3">
              <div
                className="flex items-center border rounded-xl overflow-hidden"
                style={{ borderColor: 'var(--border)' }}
              >
                <button
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                  disabled={cantidad <= 1}
                  className="w-9 h-11 text-lg font-bold hover:opacity-70 disabled:opacity-30"
                  aria-label="Quitar una unidad"
                >
                  −
                </button>
                <span className="w-10 text-center font-bold">{cantidad}</span>
                <button
                  onClick={() => setCantidad((c) => Math.min(maxCantidad, c + 1))}
                  disabled={maxedOut || cantidad >= maxCantidad}
                  className="w-9 h-11 text-lg font-bold hover:opacity-70 disabled:opacity-30"
                  aria-label="Agregar una unidad"
                >
                  +
                </button>
              </div>

              <button
                onClick={agregarAlCarrito}
                disabled={maxedOut}
                className="btn-primary flex-1"
              >
                {maxedOut
                  ? 'Sin más unidades disponibles'
                  : `🛒 Agregar al carrito · ${formatCOP(product.price * cantidad)}`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Beneficios de la tienda (los 3 mini-cards del prototipo) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
        {[
          { icono: '🛡️', texto: 'Envío Seguro en toda Colombia' },
          { icono: '✅', texto: 'Garantía Directa Wilches Pro' },
          { icono: '↺', texto: 'Cambio Garantizado 30 días' },
        ].map((b) => (
          <div
            key={b.texto}
            className="card flex items-center gap-3 px-4 py-3"
          >
            <span className="text-xl" style={{ color: 'var(--accent)' }} aria-hidden="true">
              {b.icono}
            </span>
            <p className="text-sm font-semibold">{b.texto}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
