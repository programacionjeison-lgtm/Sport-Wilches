import express from 'express'
import jwt from 'jsonwebtoken'
import { OAuth2Client } from 'google-auth-library'
import User from '../models/User.js'
import { sendWelcomeEmail } from '../services/mailer.js'

const router = express.Router()

// Cliente de verificación de Google. Solo necesitamos el ID de cliente:
// el ID Token llega firmado por Google y aquí se valida su firma,
// audiencia y vigencia criptográficamente (no confiamos en el frontend).
const clienteGoogle = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

// POST /api/auth/google → iniciar sesión o crear cuenta con Google
//
// Flujo (requisito funcional "inicio de sesión con cuentas Google"):
//   1. El botón de Google en el frontend entrega un ID Token firmado
//   2. AQUÍ se verifica con google-auth-library (firma + audiencia)
//   3. Si el correo ya tiene cuenta → se vincula y se entrega el JWT
//      (igual que el login normal; el usuario conserva sus pedidos)
//   4. Si es un correo nuevo → se crea la cuenta automáticamente
//      (sin contraseña, provider "google") y recibe su correo de bienvenida
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body || {}

    if (typeof credential !== 'string' || credential.length < 20) {
      return res.status(400).json({ error: 'Falta el token de Google (credential)' })
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      console.error('Falta la variable de entorno GOOGLE_CLIENT_ID')
      return res.status(500).json({ error: 'Configuración del servidor incompleta' })
    }

    if (!process.env.JWT_SECRET) {
      console.error('Falta la variable de entorno JWT_SECRET')
      return res.status(500).json({ error: 'Configuración del servidor incompleta' })
    }

    // Verificación de seguridad: esto falla si el token está alterado,
    // expirado o si no fue emitido para NUESTRO ID de cliente
    const ticket = await clienteGoogle.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    const { sub: googleId, email, name, email_verified } = payload

    if (!email_verified) {
      return res.status(401).json({ error: 'El correo de Google no está verificado' })
    }

    // Buscamos la cuenta por correo (normalizado a minúsculas igual que
    // el registro normal, para que no haya duplicados por mayúsculas)
    let user = await User.findOne({ email: email.toLowerCase() })

    if (!user) {
      // Cuenta nueva con Google: se crea sin contraseña y con bienvenida
      user = new User({
        name: name || 'Usuario de Google',
        email: email.toLowerCase(),
        googleId,
        provider: 'google',
      })
      await user.save()
      // Mismo requisito que el registro normal: correo de bienvenida
      await sendWelcomeEmail(user.email, user.name)
      console.log(`🆕 Cuenta creada con Google: ${user.email}`)
    } else {
      // Cuenta existente (creada con correo/clave o con Google):
      // vinculamos su googleId si todavía no lo tenía
      if (!user.googleId) {
        user.googleId = googleId
        user.provider = user.provider === 'google' ? 'google' : user.provider
      }
      await user.save()
    }

    // Mismo "boleto" JWT que el login normal → el frontend
    // guarda la sesión igual y todos los permisos siguen funcionando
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
    console.error('Error en la autenticación con Google:', error.message)
    res.status(401).json({ error: 'No pudimos verificar tu cuenta de Google' })
  }
})

export default router
