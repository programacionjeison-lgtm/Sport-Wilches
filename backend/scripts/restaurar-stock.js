import dotenv from 'dotenv'
import mongoose from 'mongoose'
import Product from '../models/Product.js'

dotenv.config()

// Restaurar el stock de los productos a sus valores originales del
// catálogo (tras las compras de prueba que descontaron stock).
// La bicicleta se queda en 10 (ya está por encima del original 5).
const OBJETIVOS = {
  'Balón de fútbol profesional': 25,
  'Guantes de boxeo 12oz': 15,
  'Raqueta de tenis grafito': 10,
  'Set de pesas ajustables 20kg': 8,
  'Tenis para running': 18,
}

await mongoose.connect(process.env.MONGO_URI)

for (const [titulo, stock] of Object.entries(OBJETIVOS)) {
  const r = await Product.updateOne({ title: titulo }, { $set: { stock } })
  console.log(r.modifiedCount ? `✅ ${titulo} → ${stock}` : `⚠️ no se tocó ${titulo}`)
}

console.log('\n=== STOCK FINAL ===')
const prods = await Product.find({}, 'title stock').sort('category')
prods.forEach((p) => console.log(p.title.padEnd(34), '→', p.stock))

await mongoose.disconnect()
console.log('👋 Listo')
