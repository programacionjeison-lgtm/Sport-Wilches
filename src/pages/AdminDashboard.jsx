import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAllOrdersAdmin, updateOrderTrackingAdmin } from '../services/api'
import { formatCOP } from '../utils/format'

const COLORES_ESTADO = {
  'Pendiente de pago': 'bg-amber-100 text-amber-700 border-amber-200',
  Pagado: 'bg-green-100 text-green-700 border-green-200',
  'En proceso': 'bg-blue-100 text-blue-700 border-blue-200',
  Enviado: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'En tránsito': 'bg-purple-100 text-purple-700 border-purple-200',
  Entregado: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Cancelado: 'bg-red-100 text-red-700 border-red-200',
  'Devolución solicitada': 'bg-purple-100 text-purple-700 border-purple-200',
}

export default function AdminDashboard() {
  const { user, token } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user || !token) return
    setLoading(true)
    getAllOrdersAdmin(token)
      .then((orders) => {
        // Calcular métricas desde los pedidos (mismo cálculo que el backend)
        const totalOrders = orders.length
        const totalRevenue = orders
          .filter(
            (o) =>
              o.estado === 'Pagado' ||
              o.estado === 'Enviado' ||
              o.estado === 'Entregado'
          )
          .reduce((sum, o) => sum + o.total, 0)

        const ordersByStatus = {}
        orders.forEach((o) => {
          ordersByStatus[o.estado] = (ordersByStatus[o.estado] || 0) + 1
        })

        const productSales = {}
        orders.forEach((order) => {
          order.items.forEach((item) => {
            if (!productSales[item.title]) {
              productSales[item.title] = {
                title: item.title,
                quantity: 0,
                revenue: 0,
              }
            }
            productSales[item.title].quantity += item.quantity
            productSales[item.title].revenue += item.price * item.quantity
          })
        })

        const salesArray = Object.values(productSales).sort(
          (a, b) => b.quantity - a.quantity
        )
        const topSelling = salesArray.slice(0, 5)
        const leastSelling = salesArray.slice(-5).reverse()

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
            .filter(
              (o) =>
                o.estado === 'Pagado' ||
                o.estado === 'Enviado' ||
                o.estado === 'Entregado'
            )
            .reduce((sum, o) => sum + o.total, 0)

          monthlySales.push({
            month: monthStart.toLocaleDateString('es-CO', {
              month: 'short',
              year: 'numeric',
            }),
            orders: monthOrders.length,
            revenue: monthRevenue,
          })
        }

        setStats({
          totalOrders,
          totalRevenue,
          ordersByStatus,
          topSelling,
          leastSelling,
          monthlySales,
          totalProducts: stats?.totalProducts || 0,
        })
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [user, token])

  if (error) {
    return (
      <div className="card text-center py-14 px-6">
        <h1 className="display-title text-2xl mb-2">Error al cargar métricas</h1>
        <p className="mb-6" style={{ color: '#f87171' }}>{error}</p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="card text-center py-14 px-6">
        <div className="text-5xl mb-4" aria-hidden="true">📊</div>
        <h1 className="display-title text-2xl mb-2">Cargando dashboard</h1>
        <p className="mb-6" style={{ color: 'var(--text-dim)' }}>
          Obteniendo métricas del negocio...
        </p>
      </div>
    )
  }

  // Solo administrador
  if (!user || user.rol !== 'admin') {
    return (
      <div className="card text-center py-14 px-6">
        <h1 className="display-title text-2xl mb-2">Acceso restringido</h1>
        <p className="mb-6" style={{ color: '#f87171' }}>
          Solo el administrador puede ver el dashboard de métricas.
        </p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </div>
    )
  }

  const statusEntries = Object.entries(stats.ordersByStatus || {})

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="display-title text-2xl sm:text-3xl">
            Panel de <span style={{ color: 'var(--accent)' }}>Métricas</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
            Análisis de ventas, productos y búsquedas de Sport-Wilches
          </p>
        </div>
        <Link
          to="/admin/pedidos"
          className="btn-ghost !py-2.5 !px-4 text-sm"
          style={{ color: 'var(--accent)' }}
        >
          ← Gestión de pedidos
        </Link>
      </div>

      {/* Tarjetas de métricas principales */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Total de pedidos
          </p>
          <p className="text-2xl font-black" style={{ color: 'var(--text)' }}>
            {stats.totalOrders}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Ingresos totales
          </p>
          <p className="text-2xl font-black" style={{ color: 'var(--accent)' }}>
            {formatCOP(stats.totalRevenue)}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Productos en catálogo
          </p>
          <p className="text-2xl font-black" style={{ color: 'var(--text)' }}>
            {stats.totalProducts}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-bold text-uppercase" style={{ color: 'var(--text-dim)' }}>
            Ticket promedio
          </p>
          <p className="text-2xl font-black" style={{ color: 'var(--text)' }}>
            {stats.totalOrders > 0
              ? formatCOP(Math.round(stats.totalRevenue / stats.totalOrders))
              : '$ 0'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        {/* Pedidos por estado */}
        <div className="card p-4 lg:col-span-1">
          <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>
            Pedidos por estado
          </h2>
          <div className="space-y-3">
            {statusEntries.length > 0 ? (
              statusEntries.map(([estado, cantidad]) => {
                const colorClase = COLORES_ESTADO[estado] || 'bg-gray-100 text-gray-700 border-gray-200'
                const [fondo, texto, borde] = colorClase.split(' ')
                const porcentaje =
                  stats.totalOrders > 0
                    ? Math.round((cantidad / stats.totalOrders) * 100)
                    : 0
                return (
                  <div key={estado} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm" style={{ color: 'var(--text)' }}>
                        {estado}
                      </span>
                      <span className="text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
                        {cantidad}
                      </span>
                    </div>
                    <div
                      className="w-full bg-surface-2 rounded-full h-2 border"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <div
                        className={`h-full rounded-full ${fondo} ${texto} ${borde}`}
                        style={{ width: `${porcentaje}%` }}
                      ></div>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                      {porcentaje}%
                    </p>
                  </div>
                )
              })
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
                No hay pedidos registrados.
              </p>
            )}
          </div>
        </div>

        {/* Ventas por mes */}
        <div className="card p-4 lg:col-span-1">
          <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>
            Ventas últimos 6 meses
          </h2>
          <div className="space-y-3">
            {stats.monthlySales.map((m) => (
              <div key={m.month} className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--text)' }}>
                    {m.month}
                  </span>
                  <span className="text-xs font-bold" style={{ color: 'var(--text-dim)' }}>
                    {formatCOP(m.revenue)}
                  </span>
                </div>
                <div
                  className="w-full bg-surface-2 rounded-full h-2 border"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: '100%' }}
                  ></div>
                </div>
                <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                  {m.orders} pedido(s)
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Productos más y menos vendidos */}
      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <div className="card p-4 lg:col-span-1">
          <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>
            🏆 Productos más vendidos
          </h2>
          <div className="space-y-3">
            {stats.topSelling.length > 0 ? (
              stats.topSelling.map((p, i) => (
                <div key={p.title} className="flex items-center gap-3">
                  <span className="text-xl font-black" style={{ color: 'var(--accent)' }}>
                    #{i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                      {p.title}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                      {p.quantity} unidad(es) vendidas
                    </p>
                  </div>
                  <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                    {formatCOP(p.revenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
                No hay datos de ventas.
              </p>
            )}
          </div>
        </div>
        <div className="card p-4 lg:col-span-1">
          <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>
            📉 Productos menos vendidos
          </h2>
          <div className="space-y-3">
            {stats.leastSelling.length > 0 ? (
              stats.leastSelling.map((p, i) => (
                <div key={p.title} className="flex items-center gap-3">
                  <span className="text-xl font-black" style={{ color: 'var(--text-dim)' }}>
                    #{i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                      {p.title}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-dim)' }}>
                      {p.quantity} unidad(es) vendidas
                    </p>
                  </div>
                  <span className="text-sm font-bold" style={{ color: 'var(--text-dim)' }}>
                    {formatCOP(p.revenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
                No hay datos de ventas.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link to="/admin/pedidos" className="btn-primary">
          Gestionar pedidos y tracking
        </Link>
      </div>
    </div>
  )
}
