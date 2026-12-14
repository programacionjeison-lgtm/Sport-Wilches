import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Product from '../models/Product.js'

dotenv.config()

const products = [
  // --- Fútbol ---
  {
    title: 'Canilleras de fútbol con tobillera',
    price: 45000,
    category: 'Fútbol',
    thumbnail: '/images/canilleras-futbol.jpg',
    description: 'Canilleras de plástico resistente con espuma interior y tobillera incluida. Talla única ajustable.',
    stock: 40,
  },
  {
    title: 'Camiseta de fútbol oficial',
    price: 110000,
    oldPrice: 140000,
    category: 'Fútbol',
    thumbnail: '/images/camiseta-futbol.jpg',
    description: 'Camiseta de manga corta, tejido transpirable, ideal para entrenamientos y partidos.',
    stock: 30,
  },

  // --- Boxeo ---
  {
    title: 'Cuerda para saltar boxeo',
    price: 35000,
    category: 'Boxeo',
    thumbnail: '/images/cuerda-boxeo.jpg',
    description: 'Cuerda de velocidad con mangos ergonómicos, ideal para calentamiento y resistencia.',
    stock: 25,
  },
  {
    title: 'Protección bucal boxeo',
    price: 25000,
    category: 'Boxeo',
    thumbnail: '/images/proteccion-bucal.jpg',
    description: 'Protector bucal moldeable, brinda protección dental durante el entrenamiento y combate.',
    stock: 50,
  },

  // --- Tenis ---
  {
    title: 'Pelotas de tenis (paquete 3)',
    price: 25000,
    category: 'Tenis',
    thumbnail: '/images/pelotas-tenis.jpg',
    description: 'Paquete de 3 pelotas de tenis de presión, aptas para todo tipo de superficie.',
    stock: 35,
  },
  {
    title: 'Overgrip para raqueta de tenis',
    price: 12000,
    category: 'Tenis',
    thumbnail: '/images/overgrip-tenis.jpg',
    description: 'Empuñadura absorbente y antideslizante para raquetas de tenis. Paquete de 3 unidades.',
    stock: 60,
  },

  // --- Ciclismo ---
  {
    title: 'Casco de ciclismo MTB',
    price: 180000,
    oldPrice: 220000,
    category: 'Ciclismo',
    thumbnail: '/images/casco-ciclismo.jpg',
    description: 'Casco ligero con ventilación múltiple y ajuste dial. Certificado de seguridad.',
    stock: 12,
  },
  {
    title: 'Guantes de ciclismo acolchados',
    price: 60000,
    category: 'Ciclismo',
    thumbnail: '/images/guantes-ciclismo.jpg',
    description: 'Guantes con palma acolchada y tela transpirable para mayor comodidad en rutas largas.',
    stock: 20,
  },

  // --- Baloncesto ---
  {
    title: 'Bomba de aire para balón',
    price: 30000,
    category: 'Baloncesto',
    thumbnail: '/images/bomba-aire.jpg',
    description: 'Bomba manual de doble acción con aguja incluida, compatible con balones de básquet.',
    stock: 18,
  },
  {
    title: 'Malla para aro de baloncesto',
    price: 40000,
    category: 'Baloncesto',
    thumbnail: '/images/malla-baloncesto.jpg',
    description: 'Malla de nylon resistente para aro estándar de baloncesto. Fácil instalación.',
    stock: 22,
  },

  // --- Gimnasio ---
  {
    title: 'Banda elástica de resistencia',
    price: 35000,
    category: 'Gimnasio',
    thumbnail: '/images/banda-elastica.jpg',
    description: 'Set de 3 bandas con distintos niveles de resistencia para entrenamiento de fuerza.',
    stock: 45,
  },
  {
    title: 'Esterilla de gimnasio 10mm',
    price: 90000,
    category: 'Gimnasio',
    thumbnail: '/images/esterilla-gimnasio.jpg',
    description: 'Esterilla antideslizante de 10mm de grosor, ideal para abdominales y ejercicios en piso.',
    stock: 15,
  },
]

async function addProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ Conectado a MongoDB Atlas')

    const saved = await Product.insertMany(products)
    console.log(`✅ Se insertaron ${saved.length} productos nuevos correctamente`)

    // Mostrar resumen por categoría
    const categorias = {}
    saved.forEach((p) => {
      categorias[p.category] = (categorias[p.category] || 0) + 1
    })
    console.log('\n📊 Resumen por categoría:')
    Object.entries(categorias).forEach(([cat, cantidad]) => {
      console.log(`   ${cat}: ${cantidad} producto(s)`)
    })

    await mongoose.disconnect()
    console.log('👋 Desconectado de MongoDB')
  } catch (error) {
    console.error('❌ Error al insertar productos:', error.message)
    process.exit(1)
  }
}

addProducts()
