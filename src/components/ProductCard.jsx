import { Link } from 'react-router-dom'
import { formatCOP } from '../utils/format'

// Tarjeta de producto del catálogo, según el prototipo:
// badge SKU sobre la foto, marca+categoría, título, stock en verde,
// precio grande y "Ver más ↗" en ámbar.
export default function ProductCard({ product }) {
  const agotado = product.stock === 0

  // Genera un código tipo SW-402 a partir del final del _id de Mongo
  const sku = `SW-${String(product.id).slice(-3).toUpperCase()}`

  return (
    <Link
      to={`/producto/${product.id}`}
      className="card overflow-hidden flex flex-col transition hover:-translate-y-1"
      style={{ transitionProperty: 'transform, box-shadow' }}
    >
      <div
        className="relative"
        style={{ backgroundColor: 'var(--surface-2)' }}
      >
        <span className="badge-sku absolute top-2 left-2 z-10">{sku}</span>
        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full h-40 object-cover"
          loading="eager"
          decode="async"
          width="400"
          height="267"
        />
        {agotado && (
          <span
            className="absolute bottom-2 left-2 text-xs font-black uppercase tracking-wider px-2 py-1 rounded"
            style={{ backgroundColor: 'rgba(239,68,68,0.15)', color: '#f87171' }}
          >
            Agotado
          </span>
        )}
      </div>

      <div className="p-3 flex flex-col gap-1 flex-1">
        <p className="text-[0.7rem] font-semibold" style={{ color: 'var(--text-dim)' }}>
          <span style={{ color: 'var(--text)' }}>Wilches Pro</span>
          {' · '}
          <span style={{ color: 'var(--accent)' }}>{product.category}</span>
        </p>

        <h2 className="font-bold text-sm leading-snug line-clamp-2">
          {product.title}
        </h2>

        <p
          className="text-xs line-clamp-2"
          style={{ color: 'var(--text-dim)' }}
        >
          {product.description}
        </p>

        <p
          className="text-xs font-bold mt-auto pt-2"
          style={{ color: agotado ? '#f87171' : 'var(--stock-ok)' }}
        >
          {agotado ? 'Agotado' : `En stock (${product.stock} ${product.stock === 1 ? 'unidad' : 'unidades'})`}
        </p>

        <div className="flex items-end justify-between gap-2 border-t pt-2 mt-1" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-lg font-black" style={{ color: 'var(--text)' }}>
              {formatCOP(product.price)}
            </span>
            {product.oldPrice && (
              <span
                className="text-xs line-through font-semibold"
                style={{ color: 'var(--text-dim)' }}
              >
                {formatCOP(product.oldPrice)}
              </span>
            )}
          </div>
          <span
            className="text-xs font-bold flex-shrink-0"
            style={{ color: 'var(--accent)' }}
          >
            Ver más ↗
          </span>
        </div>
      </div>
    </Link>
  )
}
