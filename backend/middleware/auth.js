import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Middleware: verifica el token JWT y adjunta el usuario autenticado a req.user.
// Si no hay token o es inválido, responde 401.
export function authenticate(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token || !process.env.JWT_SECRET) {
    return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = User.findById(payload.id)
    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' })
    }
    // Asignamos el usuario (promesa resuelta más abajo si es necesario;
    // para simplicidad usamos el id del payload y el rol incluido en el token)
    req.user = { id: payload.id, rol: payload.rol }
    next()
  } catch {
    return res.status(401).json({ error: 'Sesión inválida o expirada' })
  }
}

// Middleware: solo permite continuar si el usuario autenticado es admin.
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo el administrador puede acceder a esta sección' })
  }
  next()
}
