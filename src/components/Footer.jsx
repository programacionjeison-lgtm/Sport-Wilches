import { Link } from 'react-router-dom'
import ArcherLogo from './ArcherLogo'

// Footer de la tienda: identidad, acceso rápido a categorías,
// información de ayuda y sellos de pago (confianza de tienda real).
const CATEGORIAS = ['Fútbol', 'Boxeo', 'Tenis', 'Ciclismo', 'Baloncesto', 'Gimnasio', 'Running', 'Yoga']

export default function Footer() {
  return (
    <footer className="mt-12 border-t" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Marca */}
        <div>
          <p className="flex items-center gap-2 mb-2">
            <ArcherLogo size={24} />
            <span className="brand-logo text-xl">
              SPORT-<span style={{ color: 'var(--accent)' }}>WILCHES</span>
            </span>
          </p>
          <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
            Tu tienda deportiva de confianza: equipamiento profesional para cada disciplina, con garantía directa Wilches Pro.
          </p>
          <p className="text-sm mt-3" style={{ color: 'var(--text-dim)' }}>
            📍 Barrancabermeja, Santander · Colombia
          </p>
        </div>

        {/* Categorías */}
        <div>
          <p className="label-sw !mb-3">Categorías</p>
          <ul className="flex flex-col gap-1.5">
            {CATEGORIAS.slice(0, 6).map((cat) => (
              <li key={cat}>
                <Link
                  to={`/?categoria=${encodeURIComponent(cat)}`}
                  className="text-sm hover:underline"
                  style={{ color: 'var(--text-dim)' }}
                >
                  {cat}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Ayuda */}
        <div>
          <p className="label-sw !mb-3">Ayuda</p>
          <ul className="flex flex-col gap-1.5 text-sm" style={{ color: 'var(--text-dim)' }}>
            <li>🚚 Envíos gratis en Colombia</li>
            <li>↺ Cambio garantizado 30 días</li>
            <li>✅ Garantía directa Wilches Pro</li>
            <li>📦 Seguimiento desde "Mis pedidos"</li>
          </ul>
        </div>

        {/* Pagos */}
        <div>
          <p className="label-sw !mb-3">Pagos seguros</p>
          <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
            Procesamos tus pagos con{' '}
            <span className="font-bold" style={{ color: 'var(--accent)' }}>Wompi</span>, la pasarela
            certificada que protege tus datos:
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {['Tarjeta 💳', 'PSE 🏦', 'Nequi 📱'].map((metodo) => (
              <span key={metodo} className="badge-pill">{metodo}</span>
            ))}
          </div>
        </div>
      </div>

      <div
        className="border-t py-4 text-center text-xs"
        style={{ borderColor: 'var(--border)', color: 'var(--text-dim)' }}
      >
        © 2026 SPORT-WILCHES · E-commerce de artículos deportivos · Proyecto de grado SENA
      </div>
    </footer>
  )
}
