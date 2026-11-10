import { Link } from 'react-router-dom'

// Esta página se muestra cuando el usuario entra a una URL que no existe.
// En App.jsx la ruta path="*" la captura: "cualquier cosa no listada".
export default function NotFound() {
  return (
    <div className="card text-center py-14 px-6 max-w-md mx-auto">
      <p className="display-title text-6xl mb-4" style={{ color: 'var(--accent)' }}>
        404
      </p>
      <h1 className="display-title text-2xl mb-2">Página no encontrada</h1>
      <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
        La dirección que buscas no existe o fue movida.
      </p>
      <Link to="/" className="btn-primary">
        Volver al inicio
      </Link>
    </div>
  )
}
