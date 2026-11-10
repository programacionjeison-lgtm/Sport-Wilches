import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './context/CartContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { OrdersProvider } from './context/OrdersContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

// Tipografía de identidad: Archivo Black (títulos) + Inter (texto),
// servidas localmente por Vite (sin depender de internet en producción)
import '@fontsource/archivo-black'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/800.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <OrdersProvider>
          <CartProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </CartProvider>
        </OrdersProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)