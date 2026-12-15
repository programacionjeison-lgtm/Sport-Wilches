import mongoose from 'mongoose'

// Registra cada búsqueda que hace un usuario en la tienda.
// Permite saber qué productos son los más buscados para el dashboard.
const searchSchema = new mongoose.Schema(
  {
    query: { type: String, required: true, trim: true, lowercase: true },
    results: { type: Number, default: 0 }, // cuántos productos encontraron
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // opcional
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

const Search = mongoose.model('Search', searchSchema)
export default Search
