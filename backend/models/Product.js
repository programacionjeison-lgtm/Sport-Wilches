import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    // Precio de referencia "antes" (opcional): si existe, el frontend
    // lo muestra tachado y calcula el ahorro, como en el prototipado
    oldPrice: { type: Number, default: null, min: 0 },
    category: { type: String, required: true, trim: true },
    thumbnail: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
)

const Product = mongoose.model('Product', productSchema)

export default Product
