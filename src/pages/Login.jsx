import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import GoogleButton from '../components/GoogleButton'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Si el usuario fue enviado aquí por querer entrar a una página protegida,
  // ProtectedRoute nos dejó guardado en "state.from" a dónde quería ir.
  const redirectTo = location.state?.from || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [verClave, setVerClave] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Ahora el login pide al backend que verifique y entregue un token JWT.
  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(form)
      navigate(redirectTo)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      {/* Badge de prototipo + título de exhibición, como el prototipo 1 */}
      <div className="text-center mb-6">
        <span className="badge-pill">🔐 Inicio de Sesión & Autenticación</span>
        <h1 className="display-title text-3xl mt-3">
          Accede a tu <span style={{ color: 'var(--accent)' }}>Cuenta</span>
        </h1>
        <p className="text-sm mt-2" style={{ color: 'var(--text-dim)' }}>
          Ingresa tus credenciales para acceder a tus pedidos y funciones de tu cuenta.
        </p>
      </div>

      <div className="card p-6">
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
                value={form.email}
                onChange={handleChange}
                className="input-sw !pl-9"
              />
            </div>
          </div>

          <div>
            <label className="label-sw" htmlFor="password">Contraseña *</label>
            <div className="relative">
              <span
                className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                style={{ color: 'var(--text-dim)' }}
                aria-hidden="true"
              >
                🔒
              </span>
              <input
                id="password"
                type={verClave ? 'text' : 'password'}
                name="password"
                required
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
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

          <button type="submit" disabled={loading} className="btn-primary mt-1">
            {loading ? 'Verificando...' : 'Acceder al Sistema →'}
          </button>
        </form>

        <p className="text-sm mt-3 text-center">
          <Link
            to="/recuperar-clave"
            className="font-bold hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            ¿Olvidaste tu contraseña? Recupérala aquí 🔑
          </Link>
        </p>

        {/* Alternativa oficial: iniciar sesión con cuenta de Google */}
        <div className="flex items-center gap-3 my-4">
          <span className="flex-1 border-t" style={{ borderColor: 'var(--border)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-dim)' }}>
            o
          </span>
          <span className="flex-1 border-t" style={{ borderColor: 'var(--border)' }} />
        </div>

        <div className="flex justify-center">
          <GoogleButton />
        </div>

        <p className="text-sm mt-5 text-center" style={{ color: 'var(--text-dim)' }}>
          ¿Aún no tienes una cuenta registrada?{' '}
          <Link to="/registro" className="font-bold hover:underline" style={{ color: 'var(--accent)' }}>
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  )
}
