const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// Los productos vienen de MongoDB con "_id"; el resto de la app usa "id"
function normalizeProduct(product) {
  const { _id, ...rest } = product
  return { ...rest, id: _id }
}

async function request(path) {
  const response = await fetch(`${BASE_URL}${path}`)

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || `Error del servidor (${response.status})`)
  }

  return response.json()
}

export async function getProducts() {
  const products = await request('/api/products')
  return products.map(normalizeProduct)
}

export async function getProduct(id) {
  const product = await request(`/api/products/${id}`)
  return normalizeProduct(product)
}

// ---- Pedidos ----

// El token JWT viaja en el encabezado "Authorization: Bearer <token>"
function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function requestApi(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options)
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || `Error del servidor (${response.status})`)
  }

  return data
}

// POST /api/orders → guardar el pedido del usuario con sesión activa
export function createOrder(token, { items, shipping }) {
  return requestApi('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify({ items, shipping }),
  })
}

// GET /api/orders → pedidos del usuario autenticado
export function getOrders(token) {
  return requestApi('/api/orders', {
    headers: authHeaders(token),
  })
}

// ---- Usuarios ----

// POST /api/users/register → crear cuenta (devuelve token + usuario)
export function registerUser(userData) {
  return requestApi('/api/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  })
}

// POST /api/users/login → iniciar sesión (devuelve token + usuario)
export function loginUser(credentials) {
  return requestApi('/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
}

// ---- Pasarela de pagos (Wompi) ----

// POST /api/payments/link → pedir el enlace de pago de un pedido
export function createPaymentLink(token, numero) {
  return requestApi('/api/payments/link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify({ numero }),
  })
}

// GET /api/payments/verify/:numero → preguntar a Wompi si el pedido ya pagó
export function verifyPayment(token, numero) {
  return requestApi(`/api/payments/verify/${numero}`, {
    headers: authHeaders(token),
  })
}

// ---- Tracking de pedidos ----

// GET /api/orders/:numero/tracking → información pública de tracking
// (no requiere token: se puede consultar desde el correo de confirmación)
export function getOrderTracking(numero) {
  return requestApi(`/api/orders/${numero}/tracking`)
}

// ---- Búsquedas (para métricas del dashboard) ----

// POST /api/admin/searches → registrar una búsqueda
export function registerSearch(query, results) {
  return requestApi('/api/admin/searches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, results }),
  })
}

// ---- Administración de pedidos (solo admin) ----

// GET /api/admin/orders → todos los pedidos (solo admin)
export function getAllOrdersAdmin(token) {
  return requestApi('/api/admin/orders', {
    headers: authHeaders(token),
  })
}

// PATCH /api/admin/orders/:id/tracking → actualizar tracking (solo admin)
// Acepta un signal opcional para cancelar la petición si tarda demasiado
export function updateOrderTrackingAdmin(token, orderId, data, signal) {
  return requestApi(`/api/admin/orders/${orderId}/tracking`, {
    method: 'PATCH',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  })
}

// Solicitar la devolución de un pedido (postventa)
export function requestDevolution(token, orderId, motivo) {
  return requestApi(`/api/orders/${orderId}/devolucion`, {
    method: 'POST',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ motivo }),
  })
}

// Iniciar sesión / crear cuenta con Google (ID Token verificado en el backend)
export function loginWithGoogle(credential) {
  return requestApi('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  })
}

// Recuperación de contraseña (requisito funcional)
export function forgotPassword(email) {
  return requestApi('/api/users/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
}

export function resetPassword(token, password) {
  return requestApi('/api/users/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  })
}
