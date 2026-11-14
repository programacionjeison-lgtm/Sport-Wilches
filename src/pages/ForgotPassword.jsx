import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../services/api'

// Página "Recuperar contraseña" (requisito funcional).
// El usuario escribe su correo y el backend envía (si existe) un enlace
// con token para definir una clave nueva. La respuesta es genérica a
// propósito: no revela si el correo está o no registrado.
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await forgotPassword(email)
      setEnviado(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <div className="text-center mb-6">
        <span className="badge-pill">🔑 Recuperación de Contraseña</span>
        <h1 className="display-title text-3xl mt-3">
          ¿Olvidaste tu <span style={{ color: 'var(--accent)' }}>contraseña</span>?
        </h1>
        <p className="text-sm mt-2" style={{ color: 'var(--text-dim)' }}>
          Escribe el correo con el que te registraste y te enviaremos un
          enlace para crear una clave nueva.
        </p>
      </div>

      <div className="card p-6">
        {enviado ? (
          // Pantalla de confirmación (mensaje genérico del backend)
          <div className="text-center py-4">
            <div className="text-5xl mb-3" aria-hidden="true">📧</div>
            <h2 className="font-black text-lg mb-2">Revisa tu correo</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-dim)' }}>
              {enviado}
            </p>
            <Link to="/login" className="btn-primary inline-block">
              Volver al inicio de sesión
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <p
                className="text-sm rounded-xl px-3 py-2.5 mb-4 border"
                style={{
                  backgroundColor: 'rgba(239,68,68,0.1)',
                  borderColor: 'rgba(239,68,68,0.4)',
                  color: '#f87171',
                }}
              >
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="label-sw" htmlFor="email">Correo Electrónico *</label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                    style={{ color: 'var(--text-dim)' }}
                    aria-hidden="true"
                  >
                    📧
                  </span>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    required
                    placeholder="Ej: atleta@sport-wilches.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-sw !pl-9"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary mt-1">
                {loading ? 'Enviando instrucciones...' : 'Enviar instrucciones 📧'}
              </button>
            </form>

            <p className="text-sm mt-5 text-center" style={{ color: 'var(--text-dim)' }}>
              ¿Ya la recordaste?{' '}
              <Link to="/login" className="font-bold hover:underline" style={{ color: 'var(--accent)' }}>
                Inicia sesión aquí
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
