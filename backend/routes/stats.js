import express from 'express'
import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Search from '../models/Search.js'
import { authenticate, requireAdmin } from '../middleware/auth.js'

const router = express.Router()

// GET /api/admin/stats → métricas generales del dashboard (solo admin)
router.get('/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    // ---- Pedidos ----
    const orders = await Order.find().sort({ createdAt: -1 })

    const totalOrders = orders.length
    const totalRevenue = orders
      .filter((o) => o.estado === 'Pagado' || o.estado === 'Enviado' || o.estado === 'Entregado')
      .reduce((sum, o) => sum + o.total, 0)

    // Pedidos por estado
    const ordersByStatus = {}
    orders.forEach((o) => {
      ordersByStatus[o.estado] = (ordersByStatus[o.estado] || 0) + 1
    })

    // ---- Productos más y menos vendidos ----
    // Agrupamos por título de producto sumando las cantidades vendidas
    const productSales = {}
    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (!productSales[item.title]) {
          productSales[item.title] = {
            title: item.title,
            quantity: 0,
            revenue: 0,
            category: '', // se llena después si se conoce
          }
        }
        productSales[item.title].quantity += item.quantity
        productSales[item.title].revenue += item.price * item.quantity
      })
    })

    const salesArray = Object.values(productSales).sort((a, b) => b.quantity - a.quantity)

    // Obtener categorías de los productos desde la colección Product
    const products = await Product.find()
    const productMap = {}
    products.forEach((p) => {
      productMap[p.title] = p.category
    })
    salesArray.forEach((s) => {
      s.category = productMap[s.title] || 'Sin categoría'
    })

    const topSelling = salesArray.slice(0, 5)
    const leastSelling = salesArray.slice(-5).reverse()

    // ---- Ventas por mes (últimos 6 meses) ----
    const now = new Date()
    const monthlySales = []
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)

      const monthOrders = orders.filter((o) => {
        const d = new Date(o.createdAt)
        return d >= monthStart && d <= monthEnd
      })

      const monthRevenue = monthOrders
        .filter((o) => o.estado === 'Pagado' || o.estado === 'Enviado' || o.estado === 'Entregado')
        .reduce((sum, o) => sum + o.total, 0)

      monthlySales.push({
        month: monthStart.toLocaleDateString('es-CO', { month: 'short', year: 'numeric' }),
        orders: monthOrders.length,
        revenue: monthRevenue,
      })
    }

    // ---- Búsquedas más frecuentes ----
    const searches = await Search.find().sort({ createdAt: -1 }).limit(100)
    const searchCounts = {}
    searches.forEach((s) => {
      searchCounts[s.query] = (searchCounts[s.query] || 0) + 1
    })
    const topSearches = Object.entries(searchCounts)
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    // ---- Stock bajo (menos de 5 unidades) ----
    const lowStock = await Product.find({ stock: { $lt: 5 } }).sort({ stock: 1 }).limit(5)

    res.json({
      totalOrders,
      totalRevenue,
      ordersByStatus,
      topSelling,
      leastSelling,
      monthlySales,
      topSearches,
      lowStock,
      totalProducts: products.length,
    })
  } catch (error) {
    console.error('Error al obtener estadísticas:', error)
    res.status(500).json({ error: 'Error al obtener estadísticas del dashboard' })
  }
})

// POST /api/admin/searches → registrar una búsqueda (para métricas de búsqueda)
router.post('/searches', async (req, res) => {
  try {
    const { query, results } = req.body || {}

    if (!query || typeof query !== 'string' || query.trim() === '') {
      return res.status(400).json({ error: 'La consulta de búsqueda es obligatoria' })
    }

    const search = new Search({
      query: query.trim().toLowerCase(),
      results: Number(results) || 0,
    })

    await search.save()
    res.status(201).json({ message: 'Búsqueda registrada', id: search._id })
  } catch (error) {
    console.error('Error al registrar búsqueda:', error)
    res.status(500).json({ error: 'Error al registrar la búsqueda' })
  }
})

export default router
