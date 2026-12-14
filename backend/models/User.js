import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // Contraseña encriptada: SOLO para cuentas creadas con correo/clave.
    // Las cuentas creadas con Google no tienen contraseña (ver auth.js);
    // el registro normal valida su presencia antes de guardar (users.js).
    password: { type: String, select: false },
    // Identificador único de Google (el "sub" del ID Token) para
    // vincular la cuenta de Google con esta cuenta local
    googleId: { type: String, select: false },
    provider: { type: String, enum: ['local', 'google'], default: 'local' },
    // Rol del usuario: 'cliente' (compra y ve sus pedidos) o 'admin'
    // (gestiona productos, pedidos y tracking de envíos)
    rol: { type: String, enum: ['cliente', 'admin'], default: 'cliente' },
    // Recuperación de contraseña: guardamos el HASH del token (nunca el
    // token en claro) y su expiración. select:false para no exponerlos.
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
  },
  { timestamps: true }
)

const User = mongoose.model('User', userSchema)

export default User
