import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts, registerSearch } from '../services/api'
import ProductCard from '../components/ProductCard'
import SportAthletes from '../components/SportAthletes'
import Reveal from '../components/Reveal'

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [search, setSearch] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Registrar búsqueda para métricas del dashboard (solo si hay texto suficiente)
  useEffect(() => {
    if (search.trim().length >= 3) {
      registerSearch(search.trim(), filteredProducts.length)
    }
  }, [search])

  // El filtro activo se deriva DIRECTO de la URL (/?categoria=...).
  // Así el navbar, los chips y la URL siempre coinciden sin estados duplicados:
  // los chips solo cambian la URL, y el filtro se recalcula solito.
  const catParam = searchParams.get('categoria')
  const selectedCategory = catParam || 'Todas'

  function elegirCategoria(cat) {
    setSearchParams(cat === 'Todas' ? {} : { categoria: cat }, { replace: true })
  }

  // Lista de categorías únicas, calculada a partir de los productos
  const categories = ['Todas', ...new Set(products.map((p) => p.category))]

  // Aplica el filtro de categoría y el texto de búsqueda
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'Todas' || product.category === selectedCategory
    const matchesSearch = product.title
      .toLowerCase()
      .includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  })

  if (loading) {
    // Esqueleto de carga con la misma grilla de 4 columnas
    return (
      <div>
        <div className="h-6 w-52 rounded-lg mb-4 animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />
        <div className="h-11 w-full rounded-xl mb-4 animate-pulse" style={{ backgroundColor: 'var(--surface-2)' }} />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card overflow-hidden animate-pulse">
              <div className="h-40" style={{ backgroundColor: 'var(--surface-2)' }} />
              <div className="p-3 space-y-2">
                <div className="h-3 w-1/2 rounded" style={{ backgroundColor: 'var(--surface-2)' }} />
                <div className="h-4 w-3/4 rounded" style={{ backgroundColor: 'var(--surface-2)' }} />
                <div className="h-5 w-1/3 rounded" style={{ backgroundColor: 'var(--surface-2)' }} />
              </div>
            </div>
          ))}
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

  return (
    <div>
      {/* Hero de marca: gradiente oscuro + flecha de la casa + señas de confianza */}
      <Reveal
        as="section"
        className="card overflow-hidden relative mb-6 px-6 py-8 sm:px-10 sm:py-10"
        style={{
          background:
            'linear-gradient(115deg, var(--surface) 0%, var(--surface-2) 55%, color-mix(in srgb, var(--accent) 12%, var(--surface)) 100%)',
        }}
      >
        <div
          className="absolute right-0 bottom-0 hidden lg:flex items-end pointer-events-none"
          aria-hidden="true"
        >
          <SportAthletes />
        </div>

        <span className="badge-pill">🛡️ Garantía oficial Wilches Pro</span>
        <h1 className="display-title text-2xl sm:text-4xl mt-3 max-w-xl">
          Más fuerte <span style={{ color: 'var(--accent)' }}>cada día</span> 💪
        </h1>
        <p className="text-sm sm:text-base mt-2 max-w-md" style={{ color: 'var(--text-dim)' }}>
          Equipamiento profesional para cada disciplina.{' '}
          <strong style={{ color: 'var(--text)' }}>Envío gratis</strong> en compras desde $200.000.
        </p>

        <div className="flex flex-wrap gap-2 mt-5">
          {['🚚 Envío a toda Colombia', '↺ Cambios 30 días', '💳 Pagos con Wompi'].map((chip) => (
            <span
              key={chip}
              className="text-xs font-semibold px-3 py-1.5 rounded-full border"
              style={{ borderColor: 'var(--border)', color: 'var(--text-dim)' }}
            >
              {chip}
            </span>
          ))}
        </div>
      </Reveal>

      <Reveal className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <h1 className="display-title text-2xl sm:text-3xl">
          Catálogo <span style={{ color: 'var(--accent)' }}>General</span>
        </h1>
        <span className="badge-pill">
          📦 {filteredProducts.length} artículos deportivos disponibles
        </span>
      </Reveal>

      {/* Buscador */}
      <Reveal className="relative mb-4">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
          style={{ color: 'var(--text-dim)' }}
          aria-hidden="true"
        >
          🔍
        </span>
        <input
          type="text"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-sw !pl-9"
        />
      </Reveal>

      {/* Chips de categorías */}
      <Reveal className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => elegirCategoria(cat)}
            className={`chip ${selectedCategory === cat ? 'chip-active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </Reveal>

      {filteredProducts.length === 0 ? (
        <Reveal className="card p-10 text-center">
          <div className="text-4xl mb-3" aria-hidden="true">🤔</div>
          <p className="font-bold mb-1">No se encontraron productos</p>
          <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
            Prueba con otra búsqueda o cambia de categoría.
          </p>
        </Reveal>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 70}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  )
}
