import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Product from '../models/Product.js'

dotenv.config()

// Asigna oldPrice (precio de referencia "antes") a 4 productos, SIN
// tocar stocks ni pedidos. Guardado también en scripts/seed.js para
// que futuros re-seeds lo conserven.
const PRECIOS_ANTES = {
  'Raqueta de tenis grafito': 450000,
  'Bicicleta de montaña rin 29': 2800000,
  'Set de pesas ajustables 20kg': 520000,
  'Tenis para running': 380000,
}

await mongoose.connect(process.env.MONGO_URI)

for (const [titulo, oldPrice] of Object.entries(PRECIOS_ANTES)) {
  const producto = await Product.findOne({ title: titulo })
  if (!producto) {
    console.log(`⚠️ No se encontró: ${titulo}`)
    continue
  }
  producto.oldPrice = oldPrice
  await producto.save()
  console.log(
    `✅ ${titulo}: $${producto.price.toLocaleString('es-CO')} (antes $${oldPrice.toLocaleString('es-CO')})`
  )
}

await mongoose.disconnect()
console.log('👋 Listo: precios de referencia actualizados')
