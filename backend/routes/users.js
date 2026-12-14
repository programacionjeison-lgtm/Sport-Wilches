import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import User from '../models/User.js'
import { sendWelcomeEmail, sendPasswordResetEmail } from '../services/mailer.js'

const router = express.Router()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN_LENGTH = 6

function normalizarEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

// POST /api/users/register → crear una cuenta nueva
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {}

    const errores = []

    if (typeof name !== 'string' || name.trim() === '') {
      errores.push('El nombre es obligatorio')
    }

    const emailNormalizado = normalizarEmail(email)
    if (!EMAIL_REGEX.test(emailNormalizado)) {
      errores.push('El correo electrónico no es válido')
    }

    if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
      errores.push(`La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`)
    }

    if (errores.length > 0) {
      return res.status(400).json({ error: 'Datos de registro inválidos', detalles: errores })
    }

    if (!process.env.JWT_SECRET) {
      console.error('Falta la variable de entorno JWT_SECRET')
      return res.status(500).json({ error: 'Configuración del servidor incompleta' })
    }

    const existing = await User.findOne({ email: emailNormalizado })
    if (existing) {
      return res.status(400).json({ error: 'Ya existe una cuenta con ese correo.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = new User({
      name: name.trim(),
      email: emailNormalizado,
      password: hashedPassword,
      // Por defecto toda cuenta nueva es cliente.
      // El rol 'admin' se asigna directamente en la base de datos
      // o desde el panel de administración.
    })
    await newUser.save()

    // Req. funcional: al registrarse, la persona recibe un correo
    // confirmando que su cuenta fue creada con éxito.
    // (Si el correo falla, el registro igual queda guardado —
    //  sendWelcomeEmail maneja sus propios errores por dentro)
    await sendWelcomeEmail(newUser.email, newUser.name)

    const token = jwt.sign(
      { id: newUser._id, rol: newUser.rol },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        rol: newUser.rol,
      },
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Ya existe una cuenta con ese correo.' })
    }

    console.error('Error al registrar el usuario:', error)
    res.status(500).json({ error: 'Error al registrar el usuario' })
  }
})

// POST /api/users/login → iniciar sesión
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {}

    const emailNormalizado = normalizarEmail(email)
    if (!EMAIL_REGEX.test(emailNormalizado) || typeof password !== 'string' || password === '') {
      return res.status(400).json({ error: 'Correo o contraseña incorrectos.' })
    }

    if (!process.env.JWT_SECRET) {
      console.error('Falta la variable de entorno JWT_SECRET')
      return res.status(500).json({ error: 'Configuración del servidor incompleta' })
    }

    const user = await User.findOne({ email: emailNormalizado }).select('+password')
    if (!user) {
      return res.status(400).json({ error: 'Correo o contraseña incorrectos.' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ error: 'Correo o contraseña incorrectos.' })
    }

    const token = jwt.sign(
      { id: user._id, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        rol: user.rol,
      },
    })
  } catch (error) {
    console.error('Error al iniciar sesión:', error)
    res.status(500).json({ error: 'Error al iniciar sesión' })
  }
})

// POST /api/users/forgot-password → pedir el correo de recuperación
//
// Requisito funcional: recuperar contraseña olvidada.
// SEGURIDAD: la respuesta SIEMPRE es la misma, exista o no el correo,
// para que nadie pueda "adivinar" qué cuentas están registradas.
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {}
    const emailNormalizado = normalizarEmail(email)

    // Mensaje genérico para usar en todos los caminos
    const mensaje =
      'Si el correo está registrado, te enviamos las instrucciones para recuperar tu contraseña.'

    if (!EMAIL_REGEX.test(emailNormalizado)) {
      return res.json({ message: mensaje })
    }

    // select('+resetPasswordToken ...') no hace falta: el find normal
    // sí devuelve los campos (los excluimos del usuario con select:false,
    // pero aquí los necesitamos para guardar; findOne los trae si pedimos
    // explícitamente el documento completo con .select('+...'))
    const user = await User.findOne({ email: emailNormalizado }).select('+resetPasswordToken +resetPasswordExpires +googleId +provider')

    if (user && user.provider !== 'google') {
      // Token aleatorio de 32 bytes: solo vive en el correo, nunca en la BD
      const token = crypto.randomBytes(32).toString('hex')

      // En la BD guardamos SOLO su hash SHA-256 (si alguien robara la
      // base de datos, no podría usar los tokens) + expiración de 1 hora
      user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex')
      user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000)
      await user.save()

      // Si el correo falla, la respuesta sigue igual (no alertamos a nadie)
      await sendPasswordResetEmail(user.email, user.name, token)
      console.log(`🔑 Solicitud de recuperación para ${user.email}`)
    }

    res.json({ message: mensaje })
  } catch (error) {
    console.error('Error al solicitar la recuperación:', error)
    // Aun en error interno respondemos el mensaje genérico (no filtramos info)
    res.json({
      message:
        'Si el correo está registrado, te enviamos las instrucciones para recuperar tu contraseña.',
    })
  }
})

// POST /api/users/reset-password → definir la contraseña nueva con el token
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body || {}

    if (typeof token !== 'string' || token.trim() === '') {
      return res.status(400).json({ error: 'El enlace de recuperación no es válido' })
    }

    if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
      return res.status(400).json({
        error: `La nueva contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`,
      })
    }

    // Hash del token que llegó por la URL para comparar con el guardado
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpires: { $gt: new Date() }, // aún no expiró
    }).select('+resetPasswordToken +resetPasswordExpires')

    if (!user) {
      return res.status(400).json({
        error: 'El enlace no es válido o ya expiró. Solicita uno nuevo.',
      })
    }

    // Cuentas de Google no tienen contraseña local que recuperar
    if (user.provider === 'google') {
      return res.status(400).json({
        error: 'Esta cuenta inicia sesión con Google. Usa el botón "Continuar con Google".',
      })
    }

    user.password = await bcrypt.hash(password, 10)
    // El token queda "quemado": un solo uso (si se borra/roba no sirve más)
    user.resetPasswordToken = undefined
    user.resetPasswordExpires = undefined
    await user.save()

    console.log(`🔑 Contraseña restablecida para ${user.email}`)
    res.json({ message: 'Contraseña restablecida. Ya puedes iniciar sesión con tu nueva clave.' })
  } catch (error) {
    console.error('Error al restablecer la contraseña:', error)
    res.status(500).json({ error: 'Error al restablecer la contraseña' })
  }
})

export default router
