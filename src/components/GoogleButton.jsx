import { useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

// ID de cliente OAuth de Google (es un dato público, no un secreto).
// Si existe VITE_GOOGLE_CLIENT_ID en el entorno, tiene prioridad.
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '832636514924-6q4pf1in2ajc9hri69ie1jvbpmu1tjs4.apps.googleusercontent.com'

// Botón "Continuar con Google" (requisito funcional).
// Usa el botón OFICIAL de Google Identity Services: el navegador abre
// el cuadro de Google, y a este le llega un "credential" (ID Token
// firmado) que el backend verifica criptográficamente en /api/auth/google.
export default function GoogleButton() {
  const { loginGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const divBoton = useRef(null)

  const redirectTo = location.state?.from || '/'

  // Carga el script oficial de Google una sola vez y renderiza el botón
  useEffect(() => {
    if (!window.google) {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.onload = inicializarGoogle
      document.head.appendChild(script)
    } else {
      inicializarGoogle()
    }

    function inicializarGoogle() {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        // El "credential" llega cuando el usuario completa el cuadro de Google
        callback: manejarRespuestaGoogle,
        auto_select: false,
        use_fedcm_for_prompt: true,
      })
      window.google.accounts.id.renderButton(divBoton.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 320,
        locale: 'es-CO',
      })
    }

    async function manejarRespuestaGoogle(respuesta) {
      setError(null)
      setLoading(true)
      try {
        await loginGoogle(respuesta.credential)
        navigate(redirectTo)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div ref={divBoton} aria-label="Continuar con Google" />
      {loading && (
        <p className="text-xs mt-2" style={{ color: 'var(--text-dim)' }}>
          Verificando tu cuenta de Google...
        </p>
      )}
      {error && (
        <p className="text-xs mt-2" style={{ color: '#f87171' }}>
          {error}
        </p>
      )}
    </div>
  )
}
