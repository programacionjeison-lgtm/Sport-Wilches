import dotenv from 'dotenv'
import { sendOrderConfirmationEmail } from '../services/mailer.js'

dotenv.config()

// Prueba del correo de confirmación de compra (requisito funcional).
// Construye un pedido FICTICIO y lo envía a la dirección que se pase
// como argumento:  node scripts/test-order-email.js tu@correo.com
const destino = process.argv[2]

if (!destino) {
  console.log('Uso: node scripts/test-order-email.js tu@correo.com')
  process.exit(1)
}

const pedidoFalso = {
  numero: 123456,
  userEmail: destino,
  total: 320000,
  items: [
    { title: 'Tenis para running', price: 320000, quantity: 1 },
    { title: 'Balón de fútbol profesional', price: 150000, quantity: 2 },
  ],
  shipping: {
    nombre: 'Cliente de Prueba',
    direccion: 'Calle 45 #23-10',
    ciudad: 'Barrancabermeja',
    telefono: '3000000000',
  },
}

const enviado = await sendOrderConfirmationEmail(pedidoFalso)
console.log(enviado ? `✅ Enviado a ${destino}` : '❌ No se envió (revisa GMAIL_USER/GMAIL_APP_PASSWORD)')
process.exit(enviado ? 0 : 1)
