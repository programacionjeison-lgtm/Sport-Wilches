import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import GoogleButton from '../components/GoogleButton'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [verClave, setVerClave] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Validaciones en vivo: se muestran como el checklist "Validación de la
  // información" del prototipo 2 (circulito vacío = falta, ✅ = listo)
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
  const claveLarga = form.password.length >= 6
  const clavesCoinciden = form.password !== '' && form.password === form.confirmPassword

  const validaciones = [
    { texto: 'Correo electrónico válido', ok: emailValido },
    { texto: 'Contraseña de 6 o más caracteres', ok: claveLarga },
    { texto: 'Contraseñas coinciden', ok: clavesCoinciden },
  ]

  // Ahora el registro lo crea el backend (con contraseña encriptada allí)
  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      setLoading(false)
      return
    }
    if (form.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      setLoading(false)
      return
    }

    try {
      await register({ name: form.name, email: form.email, password: form.password })
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      {/* Badge + título, como el prototipo 2 */}
      <div className="text-center mb-6">
        <span className="badge-pill">📝 Registro de Usuario · Crear Cuenta Nueva</span>
        <h1 className="display-title text-3xl mt-3">
          Crea tu <span style={{ color: 'var(--accent)' }}>Cuenta</span>
        </h1>
        <p className="text-sm mt-2" style={{ color: 'var(--text-dim)' }}>
          Habilita tus compras, envíos y seguimiento de pedidos en SPORT-WILCHES.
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
            <label className="label-sw" htmlFor="name">Nombres *</label>
            <div className="relative">
              <span
                className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                style={{ color: 'var(--text-dim)' }}
                aria-hidden="true"
              >
                👤
              </span>
              <input
                id="name"
                type="text"
                name="name"
                required
                placeholder="Ej: Jeison Osses"
                value={form.name}
                onChange={handleChange}
                className="input-sw !pl-9"
              />
            </div>
          </div>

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
            <label className="label-sw" htmlFor="password">Crear Contraseña *</label>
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

          <div>
            <label className="label-sw" htmlFor="confirmPassword">Confirmar Contraseña *</label>
            <div className="relative">
              <span
                className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                style={{ color: 'var(--text-dim)' }}
                aria-hidden="true"
              >
                🔒
              </span>
              <input
                id="confirmPassword"
                type={verClave ? 'text' : 'password'}
                name="confirmPassword"
                required
                placeholder="••••••••"
                value={form.confirmPassword}
                onChange={handleChange}
                className="input-sw !pl-9"
              />
            </div>
          </div>

          {/* Validación de la información en vivo (como el prototipo) */}
          <div
            className="rounded-xl px-4 py-3 border"
            style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)' }}
          >
            <p className="label-sw !mb-2">Validación de la información:</p>
            <ul className="flex flex-col gap-1.5">
              {validaciones.map((v) => (
                <li key={v.texto} className="flex items-center gap-2 text-sm">
                  <span
                    className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[0.6rem] font-black flex-shrink-0"
                    style={
                      v.ok
                        ? { backgroundColor: 'var(--stock-ok)', color: '#0b0b0c' }
                        : { border: '1px solid var(--border)', color: 'transparent' }
                    }
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <span style={{ color: v.ok ? 'var(--text)' : 'var(--text-dim)' }}>
                    {v.texto}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-1">
            {loading ? 'Creando cuenta...' : 'Crear la Cuenta →'}
          </button>
        </form>

        {/* Alternativa oficial: crear la cuenta con Google */}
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
          ¿Ya tienes una cuenta registrada en SPORT-WILCHES?{' '}
          <Link to="/login" className="font-bold hover:underline" style={{ color: 'var(--accent)' }}>
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  )
}
