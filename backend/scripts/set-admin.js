import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'

dotenv.config()

async function main() {
  const email = process.argv[2]

  if (!email) {
    console.error('Uso: node scripts/set-admin.js <correo@ejemplo.com>')
    process.exit(1)
  }

  if (!process.env.MONGO_URI) {
    console.error('❌ Falta la variable de entorno MONGO_URI')
    process.exit(1)
  }

  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ Conectado a MongoDB')

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      console.error(`❌ No se encontró un usuario con el correo: ${email}`)
      process.exit(1)
    }

    user.rol = 'admin'
    await user.save()

    console.log(
      `✅ Usuario ${user.name} (${user.email}) ahora es ADMINISTRADOR`
    )
    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

main()
