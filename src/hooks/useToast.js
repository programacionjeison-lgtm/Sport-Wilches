import { createContext, useContext } from 'react'

// Contexto de avisos "toast" (notificaciones flotantes).
// El PDF de prototipado (sección Usabilidad → Retroalimentación) exige
// informar al usuario cuando una operación se realiza correctamente,
// por ejemplo: "Producto agregado correctamente al carrito."
export const ToastContext = createContext(null)

// Hook para lanzar avisos flotantes desde cualquier componente:
//   const showToast = useToast()
//   showToast("✅ Producto agregado correctamente al carrito.")
export function useToast() {
  return useContext(ToastContext)
}
