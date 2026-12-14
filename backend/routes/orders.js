import express from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import User from '../models/User.js'
import Product from '../models/Product.js'

const router = express.Router()

// Middleware pequeño: lee el token "Bearer xxx" del encabezado Authorization
// y devuelve el usuario que firmó el token (o null si no es válido).
async function getUserFromToken(req) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token || !process.env.JWT_SECRET) {
    return null
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    return await User.findById(payload.id)
  } catch {
    return null
  }
}

// POST /api/orders → guardar el pedido del usuario autenticado
router.post('/', async (req, res) => {
  try {
    const user = await getUserFromToken(req)
    if (!user) {
      return res.status(401).json({ error: 'Debes iniciar sesión para hacer un pedido' })
    }

    const { items, shipping } = req.body || {}

    // Validaciones básicas
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido no tiene productos' })
    }

    if (
      !shipping ||
      ['nombre', 'direccion', 'ciudad', 'telefono'].some(
        (campo) => typeof shipping[campo] !== 'string' || shipping[campo].trim() === ''
      )
    ) {
      return res.status(400).json({ error: 'Faltan los datos de envío' })
    }

    // Seguridad: los precios NO vienen del frontend.
    // Buscamos cada producto en MongoDB y usamos su precio real,
    // de paso verificamos que haya stock suficiente.
    const lineas = []

    for (const item of items) {
      if (!mongoose.isValidObjectId(item.id)) {
        return res.status(400).json({ error: `El producto "${item.id}" no es válido` })
      }

      const product = await Product.findById(item.id)
      if (!product) {
        return res.status(400).json({ error: `El producto "${item.title}" ya no existe` })
      }

      const quantity = Number(item.quantity)
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
        return res.status(400).json({
          error: `Stock insuficiente para "${product.title}" (disponible: ${product.stock})`,
        })
      }

      lineas.push({
        product: product._id,
        title: product.title,
        price: product.price, // precio real de la base de datos
        quantity,
        thumbnail: product.thumbnail,
      })
    }

    // El total lo calcula el servidor, no el cliente
    const total = lineas.reduce((sum, i) => sum + i.price * i.quantity, 0)

    const order = new Order({
      numero: Math.floor(100000 + Math.random() * 900000),
      user: user._id,
      userEmail: user.email,
      items: lineas,
      shipping,
      total,
      // El estado por defecto es "Pendiente de pago": todavía no hay
      // confirmación de la pasarela. El stock se descuenta SOLO al pagar
      // (ver routes/payments.js), como ocurre en una tienda real.
    })

    const saved = await order.save()

    // Respuesta en el "formato del frontend" (id en vez de _id)
    res.status(201).json({
      id: saved._id,
      numero: saved.numero,
      items: saved.items.map((i) => ({ id: i.product, ...i.toObject() })),
      shipping: saved.shipping,
      total: saved.total,
      estado: saved.estado,
      fecha: saved.createdAt,
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: 'Pedido inválido' })
    }

    console.error('Error al crear el pedido:', error)
    res.status(500).json({ error: 'Error al guardar el pedido' })
  }
})

// GET /api/orders → los pedidos SOLO del usuario autenticado
router.get('/', async (req, res) => {
  try {
    const user = await getUserFromToken(req)
    if (!user) {
      return res.status(401).json({ error: 'Debes iniciar sesión para ver tus pedidos' })
    }

    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 })

    res.json(
      orders.map((order) => ({
        id: order._id,
        numero: order.numero,
        items: order.items.map((i) => ({ id: i.product, ...i.toObject() })),
        shipping: order.shipping,
        total: order.total,
        estado: order.estado,
        transactionId: order.transactionId,
        devolucion: order.devolucion || null,
        tracking: order.tracking || null,
        trackingEvents: order.trackingEvents || [],
        fecha: order.createdAt,
      }))
    )
  } catch (error) {
    console.error('Error al listar los pedidos:', error)
    res.status(500).json({ error: 'Error al obtener los pedidos' })
  }
})

// POST /api/orders/:id/devolucion → solicitar la devolución de un pedido
// Requisito funcional (postventa): el cliente puede pedir devolver un
// pedido ya pagado. La solicitud queda registrada con su motivo y fecha;
// el cambio de stock y el reembolso corresponden a la gestión de la tienda.
router.post('/:id/devolucion', async (req, res) => {
  try {
    const user = await getUserFromToken(req)
    if (!user) {
      return res.status(401).json({ error: 'Debes iniciar sesión para solicitar una devolución' })
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Identificador de pedido inválido' })
    }

    const { motivo } = req.body || {}

    // El motivo es obligatorio: es la evidencia de la postventa
    if (typeof motivo !== 'string' || motivo.trim().length < 10) {
      return res.status(400).json({
        error: 'Debes explicar el motivo de la devolución (mínimo 10 caracteres)',
      })
    }

    // Solo el dueño puede devolver SU pedido (nunca el de otro usuario)
    const order = await Order.findOne({ _id: req.params.id, user: user._id })
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' })
    }

    // Reglas de negocio: solo pedidos ya pagados son devolvibles.
    // Un pedido pendiente de pago no necesita devolución, y uno ya
    // cancelado o con devolución en curso no se puede volver a solicitar.
    const ESTADOS_DEVOLUBLES = ['Pagado', 'En proceso', 'Enviado', 'Entregado']
    if (!ESTADOS_DEVOLUBLES.includes(order.estado)) {
      return res.status(400).json({
        error: `Un pedido en estado "${order.estado}" no puede devolverse`,
      })
    }

    order.estado = 'Devolución solicitada'
    order.devolucion = { motivo: motivo.trim(), fecha: new Date() }
    await order.save()

    res.json({
      message: `Devolución del pedido #${order.numero} registrada. Te contactaremos para coordinar el reembolso.`,
      estado: order.estado,
    })
  } catch (error) {
    console.error('Error al solicitar la devolución:', error)
    res.status(500).json({ error: 'Error al registrar la devolución' })
  }
})

// GET /api/orders/:numero/tracking → información pública de tracking de un pedido
// (cualquiera con el número de pedido puede consultar el estado de envío,
//  p. ej. desde el correo de confirmación sin necesidad de iniciar sesión).
router.get('/:numero/tracking', async (req, res) => {
  try {
    const { numero } = req.params

    const order = await Order.findOne({ numero: Number(numero) })
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' })
    }

    // Devolvemos solo los datos necesarios para el tracking del cliente
    res.json({
      numero: order.numero,
      estado: order.estado,
      fecha: order.createdAt,
      items: order.items.map((i) => ({ title: i.title, quantity: i.quantity })),
      shipping: order.shipping,
      tracking: order.tracking || null,
      trackingEvents: (order.trackingEvents || []).sort((a, b) => new Date(b.fecha) - new Date(a.fecha)),
    })
  } catch (error) {
    console.error('Error al obtener tracking:', error)
    res.status(500).json({ error: 'Error al obtener el tracking del pedido' })
  }
})

// PATCH /api/orders/:id/tracking → actualizar tracking de un pedido
// (llamada desde el panel del vendedor/admin al despachar el pedido).
router.patch('/:id/tracking', async (req, res) => {
  try {
    const user = await getUserFromToken(req)
    if (!user) {
      return res.status(401).json({ error: 'Debes iniciar sesión para actualizar el tracking' })
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Identificador de pedido inválido' })
    }

    const { transportista, numeroGuia, fechaEstimada, urlGuia, evento } = req.body || {}

    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' })
    }

    // Asegurar que el subdocumento tracking exista
    if (!order.tracking) order.tracking = {}

    // Actualizar datos de la guía
    if (transportista !== undefined) order.tracking.transportista = transportista
    if (numeroGuia !== undefined) order.tracking.numeroGuia = numeroGuia
    if (fechaEstimada !== undefined) order.tracking.fechaEstimada = new Date(fechaEstimada)
    if (urlGuia !== undefined) order.tracking.urlGuia = urlGuia

    // Agregar un evento al cronograma (trackingEvents)
    if (evento) {
      order.trackingEvents.push({
        fecha: new Date(),
        estado: evento.estado || order.estado,
        descripcion: evento.descripcion || '',
        ubicacion: evento.ubicacion || '',
      })

      // Si el evento trae un nuevo estado del pedido, lo actualizamos también
      if (evento.estado) {
        order.estado = evento.estado
      }
    }

    await order.save()

    res.json({
      message: 'Tracking actualizado',
      numero: order.numero,
      tracking: order.tracking,
      trackingEvents: order.trackingEvents,
      estado: order.estado,
    })
  } catch (error) {
    console.error('Error al actualizar tracking:', error)
    res.status(500).json({ error: 'Error al actualizar el tracking del pedido' })
  }
})

export default router
