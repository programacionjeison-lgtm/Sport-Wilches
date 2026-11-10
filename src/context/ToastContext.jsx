import { useCallback, useState } from 'react'
import { ToastContext } from '../hooks/useToast'

// Vivienda de los avisos toast: guarda la lista y los muestra apilados
// en la esquina inferior derecha durante ~3 segundos.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  // Muestra un aviso. Varios avisos se apilan sin taparse entre sí.
  const showToast = useCallback((message, duracion = 3200) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duracion)
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}

      <div
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs"
        role="status"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-sw card flex items-start gap-2.5 px-4 py-3">
            <span aria-hidden="true" style={{ color: 'var(--stock-ok)' }}>✅</span>
            <p className="text-sm font-semibold leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
