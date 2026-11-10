import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatCOP } from '../utils/format'

export default function Cart() {
  const { items, removeFromCart, updateQuantity, totalPrice, clearCart, getStock, getRemainingStock } = useCart()

  if (items.length === 0) {
    return (
      <div className="card text-center py-14 px-6">
        <div className="text-5xl mb-4" aria-hidden="true">🛒</div>
        <h1 className="display-title text-2xl mb-2">Tu carrito está vacío</h1>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Agrega productos desde el catálogo.
        </p>
        <Link to="/" className="btn-primary">
          Ver productos
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="display-title text-2xl sm:text-3xl mb-6">
        Tu <span style={{ color: 'var(--accent)' }}>Carrito</span>
      </h1>

      <div className="card divide-y" style={{ borderColor: 'var(--border)' }}>
        {items.map((item) => (
          <div key={item.id} className="flex flex-wrap items-center gap-4 p-4" style={{ borderColor: 'var(--border)' }}>
            <img
              src={item.thumbnail}
              alt={item.title}
              className="w-20 h-20 object-cover rounded-xl"
              style={{ backgroundColor: 'var(--surface-2)' }}
            />

            <div className="flex-1 min-w-40">
              <h2 className="font-bold text-sm line-clamp-2">{item.title}</h2>
              <p className="text-sm font-bold mt-0.5" style={{ color: 'var(--accent)' }}>
                {formatCOP(item.price)}
              </p>
            </div>

            <div
              className="flex items-center border rounded-xl overflow-hidden"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="w-9 h-9 text-lg font-bold hover:opacity-70"
                aria-label="Quitar una unidad"
              >
                −
              </button>
              <span className="w-8 text-center font-bold">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                disabled={getRemainingStock(item.id) === 0}
                className="w-9 h-9 text-lg font-bold hover:opacity-70 disabled:opacity-30"
                title={
                  getRemainingStock(item.id) === 0
                    ? `Máximo ${getStock(item.id)} unidades`
                    : undefined
                }
                aria-label="Agregar una unidad"
              >
                +
              </button>
            </div>

            {getRemainingStock(item.id) === 0 && (
              <span className="text-xs" style={{ color: 'var(--text-dim)' }}>
                Máx. {getStock(item.id)}
              </span>
            )}

            <p className="w-28 text-right font-black">
              {formatCOP(item.price * item.quantity)}
            </p>

            <button
              onClick={() => removeFromCart(item.id)}
              className="text-sm font-semibold hover:underline"
              style={{ color: '#f87171' }}
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>

      {/* Resumen estilo prototipo: Subtotal / Envío GRATIS / Total a Pagar */}
      <div className="card p-5 mt-6 flex flex-col gap-2.5 sm:max-w-sm sm:ml-auto">
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--text-dim)' }}>Subtotal</span>
          <span className="font-semibold">{formatCOP(totalPrice)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span style={{ color: 'var(--text-dim)' }}>Envío</span>
          <span
            className="font-black uppercase tracking-wide"
            style={{ color: 'var(--stock-ok)' }}
          >
            GRATIS 🚚
          </span>
        </div>
        <div
          className="border-t pt-3 flex justify-between items-center"
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="font-bold">Total a Pagar:</span>
          <span className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
            {formatCOP(totalPrice)}
          </span>
        </div>

        <div className="flex justify-between items-center gap-3 mt-2">
          <button
            onClick={clearCart}
            className="text-xs font-semibold hover:underline"
            style={{ color: 'var(--text-dim)' }}
          >
            Vaciar carrito
          </button>
          <Link to="/checkout" className="btn-primary">
            Confirmar y Despachar Pedido →
          </Link>
        </div>
      </div>
    </div>
  )
}
