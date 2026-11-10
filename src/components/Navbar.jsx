import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'
import ThemeToggle from './ThemeToggle'
import ArcherLogo from './ArcherLogo'

// Categorías del catálogo (las mismas de la semilla de productos).
// Cada una lleva al Home con el filtro seleccionado (/?categoria=...)
const CATEGORIAS = [
  'Fútbol',
  'Boxeo',
  'Tenis',
  'Ciclismo',
  'Baloncesto',
  'Gimnasio',
  'Running',
  'Yoga',
]

export default function Navbar() {
  const { totalItems } = useCart()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // El banner de envíos gratis se puede cerrar (como la X del prototipo)
  // y recordamos si el usuario ya lo cerró.
  const [banner, setBanner] = useState(
    () => localStorage.getItem('banner-oculto') !== '1'
  )

  function cerrarBanner() {
    setBanner(false)
    localStorage.setItem('banner-oculto', '1')
  }

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40">
      {banner && (
        <div className="top-banner relative px-4 py-2 flex items-center justify-center text-center">
          <p className="text-xs sm:text-sm font-bold flex items-center gap-2">
            <span aria-hidden="true">🛡️</span>
            Envíos gratis en Colombia · Garantía oficial Wilches Pro
          </p>
          <button
            onClick={cerrarBanner}
            className="absolute right-3 text-white/90 hover:text-white text-lg leading-none"
            aria-label="Cerrar aviso"
          >
            ✕
          </button>
        </div>
      )}

      <nav
        className="max-w-6xl mx-auto flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 border-b"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        {/* Marca: arquero + nombre */}
        <Link to="/" className="flex items-center gap-2 mr-2 flex-shrink-0">
          <ArcherLogo size={26} />
          <span className="brand-logo text-lg sm:text-xl whitespace-nowrap">
            SPORT-<span style={{ color: 'var(--accent)' }}>WILCHES</span>
          </span>
        </Link>

        {/* Categorías del catálogo */}
        <div className="hidden lg:flex items-center gap-1 flex-1 min-w-0 overflow-hidden">
          {CATEGORIAS.map((cat) => (
            <Link
              key={cat}
              to={`/?categoria=${encodeURIComponent(cat)}`}
              className="text-sm font-medium px-2.5 py-1.5 rounded-lg whitespace-nowrap transition"
              style={{ color: 'var(--text-dim)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--accent)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-dim)'
              }}
            >
              {cat}
            </Link>
          ))}
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-2 ml-auto">
          <ThemeToggle />

          {user ? (
            <>
              <Link to="/pedidos" className="btn-ghost !py-2 hidden sm:inline-flex">
                📦 Mis pedidos
              </Link>
              <span
                className="hidden md:inline text-sm"
                style={{ color: 'var(--text-dim)' }}
              >
                Hola, {user.name.split(' ')[0]}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-semibold hover:underline"
                style={{ color: '#ef4444' }}
              >
                Salir
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary !py-2 !px-4 text-sm">
              Ingresar
            </Link>
          )}

          <Link to="/carrito" className="relative btn-primary !py-2 !px-4 text-sm">
            🛒 Carrito
            {totalItems > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 flex items-center justify-center text-xs font-black rounded-full"
                style={{ backgroundColor: '#ef4444', color: '#fff' }}
              >
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  )
}
