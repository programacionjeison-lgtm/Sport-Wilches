import nodemailer from 'nodemailer'

// Variables de entorno que tú agregarás al .env:
//   GMAIL_USER = el correo que envía (ej. sportwilches2026@gmail.com)
//   GMAIL_APP_PASSWORD = la contraseña de aplicación de 16 caracteres
let transportador = null

function getTransportador() {
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    return null // sin configuración, no hay cartero disponible
  }

  if (!transportador) {
    transportador = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        // Gmail muestra la contraseña con espacios; se los quitamos
        pass: String(GMAIL_APP_PASSWORD).replace(/\s+/g, ''),
      },
    })
  }

  return transportador
}

export async function sendOrderConfirmationEmail(order) {
  const cartero = getTransportador()

  if (!cartero) {
    console.log('ℹ️ No hay SMTP configurado: no se envió el correo de confirmación de compra')
    return false
  }

  // Filas de la tabla de productos: cada ítem con cantidad y precio
  const filas = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px 0; font-size: 14px; color: #1f2937;">
            ${item.title} <span style="color: #6b7280;">× ${item.quantity}</span>
          </td>
          <td style="padding: 8px 0; font-size: 14px; color: #1f2937; text-align: right; white-space: nowrap;">
            ${(item.price * item.quantity).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })}
          </td>
        </tr>`
    )
    .join('')

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #15161a; color: #ffffff; padding: 24px; text-align: center;">
        <div style="font-size: 40px;">📦</div>
        <h1 style="margin: 0; font-size: 22px;">Sport-Wilches</h1>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Tu tienda de artículos deportivos</p>
      </div>

      <div style="padding: 24px; color: #1f2937;">
        <h2 style="margin: 0 0 8px; font-size: 18px;">¡Pago confirmado! 🎉</h2>
        <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.5;">
          Hola, recibimos correctamente tu pago.
        </p>

        <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
          <p style="margin: 0; font-size: 13px; color: #92400e;">Número de tu pedido:</p>
          <p style="margin: 4px 0 0; font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #92400e;">#${order.numero}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 12px;">
          ${filas}
          <tr>
            <td style="padding: 10px 0; border-top: 2px solid #e5e7eb; font-size: 15px; font-weight: bold;">Total pagado</td>
            <td style="padding: 10px 0; border-top: 2px solid #e5e7eb; font-size: 15px; font-weight: bold; text-align: right; white-space: nowrap;">
              ${order.total.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })}
            </td>
          </tr>
        </table>

        <p style="margin: 0 0 4px; font-size: 13px; color: #6b7280;">Dirección de envío:</p>
        <p style="margin: 0 0 16px; font-size: 14px;">
          ${order.shipping.nombre} · ${order.shipping.direccion}, ${order.shipping.ciudad} · Tel: ${order.shipping.telefono}
        </p>

        <a href="${process.env.FRONTEND_URL || 'https://sport-wilches.vercel.app'}/pedidos"
           style="display: inline-block; background-color: #f59e0b; color: #15161a; font-weight: bold; font-size: 14px; padding: 10px 24px; border-radius: 9999px; text-decoration: none;">
          Ver el estado de mi pedido →
        </a>
      </div>

      <div style="padding: 16px 24px; background-color: #f9fafb; color: #6b7280; font-size: 12px; text-align: center;">
        Este es un correo automático de confirmación de compra — no respondas a este mensaje.
      </div>
    </div>
  `

  const texto = `
¡Pago confirmado! 🎉
Recibimos correctamente tu pago en Sport-Wilches.
Número de pedido: #${order.numero}
Total pagado: ${order.total.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })}
Productos: ${order.items.map((i) => `${i.title} x${i.quantity}`).join(', ')}
Dirección de envío: ${order.shipping.direccion}, ${order.shipping.ciudad}
Consulta el estado de tu pedido en la sección "Mis pedidos" de la tienda.
Este es un correo automático; no respondas a este mensaje.
  `

  try {
    await cartero.sendMail({
      from: `"Sport-Wilches 🏀" <${process.env.SMTP_FROM || process.env.GMAIL_USER}>`,
      to: order.userEmail,
      subject: `📦 ¡Pago confirmado! Tu pedido #${order.numero} está en camino`,
      text: texto,
      html: html,
    })
    console.log(`📧 Correo de confirmación enviado a ${order.userEmail} (pedido #${order.numero})`)
    return true
  } catch (error) {
    // Igual que el correo de bienvenida: si el correo falla,
    // la confirmación del pago NO debe fallar.
    console.error('❌ Error al enviar el correo de confirmación:', error.message)
    return false
  }
}

// Correo para recuperar la contraseña: envía el enlace con el token
// (único, de un solo uso y con expiración de 1 hora en el backend)
export async function sendPasswordResetEmail(to, name, token) {
  const cartero = getTransportador()

  if (!cartero) {
    console.log('ℹ️ No hay SMTP configurado: no se envió el correo de recuperación')
    return false
  }

  const firstName = (name || '').trim().split(' ')[0] || 'deportista'
  const enlace = `${process.env.FRONTEND_URL || 'https://sport-wilches.vercel.app'}/restablecer-clave?token=${token}`

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #15161a; color: #ffffff; padding: 24px; text-align: center;">
        <div style="font-size: 40px;">🔑</div>
        <h1 style="margin: 0; font-size: 22px;">Sport-Wilches</h1>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Tu tienda de artículos deportivos</p>
      </div>

      <div style="padding: 24px; color: #1f2937;">
        <h2 style="margin: 0 0 8px; font-size: 18px;">Recupera tu contraseña 🔑</h2>
        <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.5;">
          Hola <strong>${firstName}</strong>, recibimos una solicitud para restablecer la
          contraseña de tu cuenta <strong>${to}</strong>.
        </p>
        <a href="${enlace}"
           style="display: inline-block; background-color: #f59e0b; color: #15161a; font-weight: bold; font-size: 14px; padding: 10px 24px; border-radius: 9999px; text-decoration: none; margin-bottom: 16px;">
          Restablecer mi contraseña →
        </a>
        <p style="margin: 0 0 6px; font-size: 13px; line-height: 1.6; color: #6b7280;">
          ⏳ El enlace es válido por <strong>1 hora</strong> y solo puede usarse una vez.
        </p>
        <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #6b7280;">
          🛡️ Si tú <strong>no</strong> solicitaste este cambio, ignora este mensaje:
          tu cuenta sigue segura y nadie cambió nada.
        </p>
      </div>

      <div style="padding: 16px 24px; background-color: #f9fafb; color: #6b7280; font-size: 12px; text-align: center;">
        Este es un correo automático de recuperación — no respondas a este mensaje.
      </div>
    </div>
  `

  const texto = `
Recupera tu contraseña 🔑
Hola ${firstName}, recibimos una solicitud para restablecer la contraseña de tu cuenta ${to}.
Abre este enlace para crear tu contraseña nueva (válido por 1 hora, de un solo uso):
${enlace}
Si no solicitaste este cambio, ignora este mensaje: tu cuenta sigue segura.
  `

  try {
    await cartero.sendMail({
      from: `"Sport-Wilches 🏀" <${process.env.SMTP_FROM || process.env.GMAIL_USER}>`,
      to,
      subject: '🔑 Recupera tu contraseña — Sport-Wilches',
      text: texto,
      html: html,
    })
    console.log(`📧 Correo de recuperación enviado a ${to}`)
    return true
  } catch (error) {
    console.error('❌ Error al enviar el correo de recuperación:', error.message)
    return false
  }
}

// Correo de notificación de tracking: se envía al cliente cuando el
// vendedor actualiza el estado de envío (ej. "Enviado" o "Entregado").
export async function sendOrderTrackingEmail(order, estadoAnterior, tracking) {
  const cartero = getTransportador()

  if (!cartero) {
    console.log('ℹ️ No hay SMTP configurado: no se envió el correo de tracking')
    return false
  }

  const nombre = (order.userEmail || '').split('@')[0] || 'deportista'
  const tieneGuia = tracking?.numeroGuia
  const transportista = tracking?.transportista || 'por asignar'
  const fechaEstimada = tracking?.fechaEstimada
    ? new Date(tracking.fechaEstimada).toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'por confirmar'

  const enlaceTracking = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/pedido/${order.numero}/tracking`

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #15161a; color: #ffffff; padding: 24px; text-align: center;">
        <div style="font-size: 40px;">🚚</div>
        <h1 style="margin: 0; font-size: 22px;">Sport-Wilches</h1>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Tu tienda de artículos deportivos</p>
      </div>

      <div style="padding: 24px; color: #1f2937;">
        <h2 style="margin: 0 0 8px; font-size: 18px;">Estado de envío actualizado 📦</h2>
        <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.5;">
          Hola <strong>${nombre}</strong>, tu pedido <strong>#${order.numero}</strong>
          ha cambiado su estado de envío.
        </p>

        <div style="background-color: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
          <p style="margin: 0; font-size: 13px; color: #92400e;">Estado actual:</p>
          <p style="margin: 4px 0 0; font-size: 20px; font-weight: bold; color: #92400e;">
            ${estadoAnterior ? estadoAnterior.charAt(0).toUpperCase() + estadoAnterior.slice(1) : '—'}
          </p>
        </div>

        ${tieneGuia ? `
        <div style="background-color: #dcfce7; border: 1px solid #22c55e; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
          <p style="margin: 0; font-size: 13px; color: #166534;">Transportista:</p>
          <p style="margin: 4px 0 0; font-size: 16px; font-weight: bold; color: #166534;">${transportista}</p>
          <p style="margin: 4px 0 0; font-size: 13px; color: #166534;">N.º de guía: <strong>${tieneGuia}</strong></p>
          <p style="margin: 4px 0 0; font-size: 13px; color: #166534;">Fecha estimada de entrega: <strong>${fechaEstimada}</strong></p>
        </div>
        ` : ''}

        <a href="${enlaceTracking}"
           style="display: inline-block; background-color: #f59e0b; color: #15161a; font-weight: bold; font-size: 14px; padding: 10px 24px; border-radius: 9999px; text-decoration: none;">
          Ver seguimiento completo →
        </a>

        <p style="margin: 16px 0 0; font-size: 13px; line-height: 1.6; color: #6b7280;">
          Puedes consultar el cronograma detallado de tu envío en la sección "Mis pedidos"
          de la tienda, o haciendo clic en el botón de arriba.
        </p>
      </div>

      <div style="padding: 16px 24px; background-color: #f9fafb; color: #6b7280; font-size: 12px; text-align: center;">
        Este es un correo automático de Sport-Wilches — no respondas a este mensaje.
      </div>
    </div>
  `

  const texto = `
Estado de envío actualizado 📦
Hola ${nombre}, tu pedido #${order.numero} ha cambiado su estado de envío.
Estado actual: ${estadoAnterior || '—'}
${tieneGuia ? `Transportista: ${transportista}\nN.º de guía: ${tieneGuia}\nFecha estimada de entrega: ${fechaEstimada}\n` : ''}
Consulta el seguimiento completo: ${enlaceTracking}
Este es un correo automático; no respondas a este mensaje.
  `

  try {
    await cartero.sendMail({
      from: `"Sport-Wilches 🏀" <${process.env.SMTP_FROM || process.env.GMAIL_USER}>`,
      to: order.userEmail,
      subject: `🚚 Tu pedido #${order.numero} ha sido actualizado — Estado de envío`,
      text: texto,
      html: html,
    })
    console.log(`📧 Correo de tracking enviado a ${order.userEmail} (pedido #${order.numero})`)
    return true
  } catch (error) {
    // Si el correo falla, la actualización del tracking no debe fallar.
    console.error('❌ Error al enviar el correo de tracking:', error.message)
    return false
  }
}

// Correo de bienvenida: se envía al registrarse (requisito anterior)
export async function sendWelcomeEmail(to, name) {
  const cartero = getTransportador()

  if (!cartero) {
    console.log('ℹ️ No hay SMTP configurado: no se envió el correo de bienvenida')
    return false
  }

  // "Brand" del correo: colores de la tienda (azul) y saludo personalizado
  const firstName = (name || '').trim().split(' ')[0] || 'deportista'

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #2563eb; color: #ffffff; padding: 24px; text-align: center;">
        <div style="font-size: 40px;">🏀</div>
        <h1 style="margin: 0; font-size: 22px;">Sport-Wilches</h1>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Tu tienda de artículos deportivos</p>
      </div>

      <div style="padding: 24px; color: #1f2937;">
        <h2 style="margin: 0 0 8px; font-size: 18px;">¡Tu registro fue exitoso! 🎉</h2>
        <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.5;">
          Hola <strong>${firstName}</strong>, tu cuenta fue creada con el correo
          <strong>${to}</strong>. Ahora puedes:
        </p>
        <ul style="margin: 0 0 16px; padding-left: 20px; font-size: 14px; line-height: 1.7;">
          <li>Explorar el catálogo de productos ⚽</li>
          <li>Agregar artículos a tu carrito 🛒</li>
          <li>Realizar tus pedidos y ver el historial 📦</li>
        </ul>
        <p style="margin: 0; font-size: 14px; line-height: 1.5;">
          ¡Gracias por confiar en nosotros! Nos vemos en la cancha.
        </p>
      </div>

      <div style="padding: 16px 24px; background-color: #f9fafb; color: #6b7280; font-size: 12px; text-align: center;">
        Este es un correo automático de registro — no respondas a este mensaje.
      </div>
    </div>
  `

  const texto = `
¡Tu registro fue exitoso! 🎉
Hola ${firstName}, tu cuenta fue creada con el correo ${to}.
Explora el catálogo, arma tu carrito y realiza tus pedidos en Sport-Wilches.
Este es un correo automático; no respondas a este mensaje.
  `

  try {
    await cartero.sendMail({
      from: `"Sport-Wilches 🏀" <${process.env.SMTP_FROM || process.env.GMAIL_USER}>`,
      to,
      subject: '🏀 ¡Tu registro en Sport-Wilches fue exitoso!',
      text: texto,
      html: html,
    })
    console.log(`📧 Correo de bienvenida enviado a ${to}`)
    return true
  } catch (error) {
    // Importante: si el correo falla, el registro NO debe fallar.
    console.error('❌ Error al enviar el correo de bienvenida:', error.message)
    return false
  }
}
