import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'

dotenv.config()

const ADMIN_EMAIL = 'sportwilches2026@gmail.com'

async function limpiarProduccion() {
  if (!process.env.MONGO_URI) {
    console.error('❌ Falta la variable de entorno MONGO_URI')
    process.exit(1)
  }

  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ Conectado a MongoDB Atlas')

    // ---------------------------------------------------------
    // 1. BORRAR USUARIOS EXCEPTO EL ADMINISTRADOR
    // ---------------------------------------------------------
    const adminUser = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })
    if (!adminUser) {
      console.error(`❌ No se encontró el administrador: ${ADMIN_EMAIL}`)
      console.error('   Primero asegúrate de que el admin existe en la base de datos.')
      process.exit(1)
    }

    console.log(`👑 Administrador encontrado: ${adminUser.name} (${adminUser.email})`)

    const resultadoUsuarios = await User.deleteMany({
      email: { $ne: ADMIN_EMAIL.toLowerCase() }
    })

    console.log(`🗑️  Usuarios eliminados: ${resultadoUsuarios.deletedCount}`)

    // ---------------------------------------------------------
    // 2. RESTABLECER STOCK DE PRODUCTOS
    // ---------------------------------------------------------
    const productos = await Product.find()
    console.log(`📦 Productos encontrados: ${productos.length}`)

    for (const producto of productos) {
      // Asignar stock razonable según la categoría o un valor por defecto
      let nuevoStock = 20 // stock por defecto

      if (producto.category === 'Fútbol') nuevoStock = 25
      if (producto.category === 'Boxeo') nuevoStock = 15
      if (producto.category === 'Tenis') nuevoStock = 12
      if (producto.category === 'Ciclismo') nuevoStock = 8
      if (producto.category === 'Baloncesto') nuevoStock = 18
      if (producto.category === 'Gimnasio') nuevoStock = 15
      if (producto.category === 'Running') nuevoStock = 20
      if (producto.category === 'Yoga') nuevoStock = 30

      producto.stock = nuevoStock
      await producto.save()
    }

    console.log('✅ Stock restablecido en todos los productos')

    // ---------------------------------------------------------
    // 3. BORRAR PEDIDOS DE PRUEBA (opcional)
    // ---------------------------------------------------------
    const resultadoPedidos = await Order.deleteMany({})
    console.log(`🗑️  Pedidos eliminados: ${resultadoPedidos.deletedCount}`)

    // ---------------------------------------------------------
    // RESUMEN
    // ---------------------------------------------------------
    console.log('\n========================================')
    console.log('✅ BASE DE DATOS LIMPIA PARA ESTRENAR')
    console.log('========================================')
    console.log(`👤 Usuario administrador conservado: ${adminUser.email}`)
    console.log(`📦 Productos con stock restablecido: ${productos.length}`)
    console.log(`📋 Pedidos eliminados: ${resultadoPedidos.deletedCount}`)
    console.log('\nAhora puedes iniciar sesión como administrador y empezar de cero.')
    console.log('========================================\n')

    await mongoose.disconnect()
    console.log('👋 Desconectado de MongoDB')
  } catch (error) {
    console.error('❌ Error al limpiar la base de datos:', error.message)
    process.exit(1)
  }
}

limpiarProduccion()
