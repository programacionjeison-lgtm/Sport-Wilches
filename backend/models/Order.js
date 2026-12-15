import mongoose from 'mongoose'

// Sub-esquema: cada línea de producto dentro de un pedido
// (guardamos una "foto" del producto comprado, no una referencia viva)
const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    thumbnail: { type: String, required: true, trim: true },
  },
  { _id: false }
)

// Sub-esquema: dirección de envío
const shippingSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    direccion: { type: String, required: true, trim: true },
    ciudad: { type: String, required: true, trim: true },
    telefono: { type: String, required: true, trim: true },
  },
  { _id: false }
)

const orderSchema = new mongoose.Schema(
  {
    // Número "comercial" (6 dígitos) que se le muestra al cliente
    numero: { type: Number, required: true },

    // Dueño del pedido — se llena con el usuario del token JWT,
    // nunca con lo que el frontend diga
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userEmail: { type: String, required: true },

    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    shipping: { type: shippingSchema, required: true },
    total: { type: Number, required: true, min: 0 },
    // Ciclo de vida del pedido:
    //   Pendiente de pago → el pedido existe pero Wompi aún no confirma el pago
    //   Pagado → la pasarela confirma el pago (y entonces se descuenta el stock)
    //   En proceso → ya preparándose para el envío
    //   Enviado / Entregado / Cancelado
    //   Devolución solicitada → el cliente pidió devolver el pedido (postventa)
    estado: {
      type: String,
      enum: [
        'Pendiente de pago',
        'Pagado',
        'En proceso',
        'Enviado',
        'En tránsito',
        'Entregado',
        'Cancelado',
        'Devolución solicitada',
      ],
      default: 'Pendiente de pago',
    },
    // Postventa: si el cliente solicitó una devolución, aquí queda la
    // evidencia (motivo obligatorio y fecha de la solicitud)
    devolucion: {
      motivo: { type: String, trim: true },
      fecha: { type: Date },
    },
    // ID de la transacción que Wompi nos informo cuando el pago se confirmó
    transactionId: { type: String },
    // ID del enlace de pago de Wompi (para poder preguntarle la transacción)
    paymentLinkId: { type: String },

    // ---- Tracking de envío ----
    // Información de la guía de envío (se llena cuando el pedido se despacha)
    tracking: {
      transportista: { type: String, trim: true }, // ej. 'Servientrega', 'Coordinadora', 'Envia'
      numeroGuia: { type: String, trim: true },    // número de guía para rastrear en la web del transportista
      fechaEstimada: { type: Date },                // fecha estimada de entrega
      urlGuia: { type: String, trim: true },        // enlace directo al tracking del transportista (opcional)
    },
    // Cronograma de eventos del pedido (timeline de tracking)
    // Ejemplos: 'Pedido recibido', 'Pagado', 'En proceso', 'Enviado', 'En tránsito', 'Entregado', 'Excepción'
    trackingEvents: [
      {
        fecha: { type: Date, default: Date.now },
        estado: { type: String, trim: true },
        descripcion: { type: String, trim: true },
        ubicacion: { type: String, trim: true }, // ciudad u oficina
      },
    ],
  },
  { timestamps: true } // crea createdAt (fecha del pedido) automáticamente
)

const Order = mongoose.model('Order', orderSchema)

export default Order
