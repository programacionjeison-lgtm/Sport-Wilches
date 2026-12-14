import express from 'express'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import { sendOrderTrackingEmail } from '../services/mailer.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// GET /api/admin/orders → todos los pedidos (solo admin)
// Devuelve lista completa con tracking para el panel de administración.
router.get('/orders', authenticate, requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })

    res.json(
      orders.map((order) => ({
        id: order._id,
        numero: order.numero,
        userEmail: order.userEmail,
        items: order.items.map((i) => ({ title: i.title, quantity: i.quantity })),
        shipping: order.shipping,
        total: order.total,
        estado: order.estado,
        fecha: order.createdAt,
        tracking: order.tracking || null,
        trackingEvents: (order.trackingEvents || []).sort(
          (a, b) => new Date(b.fecha) - new Date(a.fecha)
        ),
        devolucion: order.devolucion || null,
      }))
    )
  } catch (error) {
    console.error('Error al listar pedidos (admin):', error)
    res.status(500).json({ error: 'Error al obtener los pedidos' })
  }
})

// PATCH /api/admin/orders/:id/tracking → actualizar tracking (solo admin)
// El admin asigna transportista, número de guía, fecha estimada y/o
// agrega un evento al cronograma. Si el estado cambia, se avisa por email.
router.patch('/orders/:id/tracking', authenticate, requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Identificador de pedido inválido' })
    }

    const { transportista, numeroGuia, fechaEstimada, urlGuia, evento } = req.body || {}

    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' })
    }

    const estadoAnterior = order.estado

    // Asegurar que el subdocumento tracking exista
    if (!order.tracking) order.tracking = {}

    // Actualizar datos de la guía
    if (transportista !== undefined) order.tracking.transportista = transportista
    if (numeroGuia !== undefined) order.tracking.numeroGuia = numeroGuia
    if (fechaEstimada !== undefined) order.tracking.fechaEstimada = new Date(fechaEstimada)
    if (urlGuia !== undefined) order.tracking.urlGuia = urlGuia

    // Agregar evento al cronograma
    if (evento) {
      order.trackingEvents.push({
        fecha: new Date(),
        estado: evento.estado || order.estado,
        descripcion: evento.descripcion || '',
        ubicacion: evento.ubicacion || '',
      })

      if (evento.estado) {
        order.estado = evento.estado
      }
    }

    await order.save()

    // Enviar correo de notificación al cliente (no bloquea si falla)
    if (order.estado !== estadoAnterior || numeroGuia) {
      await sendOrderTrackingEmail(order, estadoAnterior, order.tracking)
    }

    res.json({
      message: 'Tracking actualizado correctamente',
      numero: order.numero,
      tracking: order.tracking,
      trackingEvents: order.trackingEvents,
      estado: order.estado,
    })
  } catch (error) {
    console.error('Error al actualizar tracking (admin):', error)
    res.status(500).json({ error: 'Error al actualizar el tracking del pedido' })
  }
})

export default router
