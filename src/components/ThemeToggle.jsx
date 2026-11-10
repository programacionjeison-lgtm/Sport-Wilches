import { useEffect, useState } from 'react'

const KEYS = 'site-theme'

// Conmutador claro/oscuro. Guarda la preferencia del usuario en
// localStorage y la aplica poniendo data-theme en <html>.
// (index.css lee data-theme para elegir la paleta de colores.)
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(KEYS) || 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(KEYS, theme)
    } catch {
      /* localStorage puede fallar en modo privado; no es grave */
    }
  }, [theme])

  const esOscuro = theme === 'dark'

  return (
    <button
      onClick={() => setTheme(esOscuro ? 'light' : 'dark')}
      className="btn-ghost !px-3"
      title={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      aria-label={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      <span aria-hidden="true">{esOscuro ? '☀️' : '🌙'}</span>
      <span className="hidden sm:inline text-xs font-bold uppercase tracking-wide">
        {esOscuro ? 'Claro' : 'Oscuro'}
      </span>
    </button>
  )
}
