import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../services/api'

// Página "Restablecer contraseña": llega aquí desde el enlace del correo
// (/restablecer-clave?token=...). Si el token es válido y no expiró, el
// usuario define su nueva clave; el token queda quemado tras un solo uso.
const MIN_CLAVE = 6

export default function ResetPassword() {
  const [searchParams] = useSearchParams()

  const tokenUrl = searchParams.get('token') || ''

  const [clave, setClave] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [listo, setListo] = useState(false)

  // Checklist de validación en vivo, igual que en el registro
  const reglas = [
    { id: 'largo', ok: clave.length >= MIN_CLAVE, texto: `Mínimo ${MIN_CLAVE} caracteres` },
    { id: 'coincide', ok: clave.length > 0 && clave === confirmar, texto: 'Ambas contraseñas coinciden' },
  ]
  const formularioValido = reglas.every((r) => r.ok)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const result = await resetPassword(tokenUrl, clave)
      setListo(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <div className="text-center mb-6">
        <span className="badge-pill">🔑 Restablecer Contraseña</span>
        <h1 className="display-title text-3xl mt-3">
          Crea tu <span style={{ color: 'var(--accent)' }}>clave nueva</span>
        </h1>
      </div>

      <div className="card p-6">
        {listo ? (
          <div className="text-center py-4">
            <div className="text-5xl mb-3" aria-hidden="true">✅</div>
            <h2 className="font-black text-lg mb-2">¡Contraseña actualizada!</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-dim)' }}>
              {listo}
            </p>
            <Link to="/login" className="btn-primary inline-block">
              Ir a iniciar sesión →
            </Link>
          </div>
        ) : (
          <>
            {!tokenUrl && (
              <p
                className="text-sm rounded-xl px-3 py-2.5 mb-4 border"
                style={{
                  backgroundColor: 'rgba(239,68,68,0.1)',
                  borderColor: 'rgba(239,68,68,0.4)',
                  color: '#f87171',
                }}
              >
                Falta el enlace de recuperación. Solicita uno nuevo desde
                la página de recuperación de contraseña.
              </p>
            )}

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
                <label className="label-sw" htmlFor="clave">Contraseña nueva *</label>
                <div className="relative">
                  <span
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                    style={{ color: 'var(--text-dim)' }}
                    aria-hidden="true"
                  >
                    🔒
                  </span>
                  <input
                    id="clave"
                    type={verClave ? 'text' : 'password'}
                    name="clave"
                    required
                    placeholder="••••••••"
                    value={clave}
                    onChange={(e) => setClave(e.target.value)}
                    className="input-sw !pl-9 !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setVerClave((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
                    style={{ color: 'var(--accent)' }}
                    aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {verClave ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div>
                <label className="label-sw" htmlFor="confirmar">Confirma tu contraseña *</label>
                <input
                  id="confirmar"
                  type={verClave ? 'text' : 'password'}
                  name="confirmar"
                  required
                  placeholder="••••••••"
                  value={confirmar}
                  onChange={(e) => setConfirmar(e.target.value)}
                  className="input-sw"
                />
              </div>

              {/* Checklist en vivo, como en el registro */}
              <ul className="flex flex-col gap-1.5">
                {reglas.map((r) => (
                  <li key={r.id} className="text-xs font-semibold flex items-center gap-1.5">
                    <span style={{ color: r.ok ? 'var(--stock-ok, #22c55e)' : 'var(--text-dim)' }}>
                      {r.ok ? '✅' : '⭕'}
                    </span>
                    <span style={{ color: r.ok ? 'var(--text)' : 'var(--text-dim)' }}>{r.texto}</span>
                  </li>
                ))}
              </ul>

              <button
                type="submit"
                disabled={loading || !formularioValido || !tokenUrl}
                className="btn-primary mt-1 disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Guardar contraseña nueva →'}
              </button>
            </form>

            <p className="text-sm mt-5 text-center" style={{ color: 'var(--text-dim)' }}>
              ¿Prefieres pedir otro enlace?{' '}
              <Link to="/recuperar-clave" className="font-bold hover:underline" style={{ color: 'var(--accent)' }}>
                Solicitar de nuevo
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
