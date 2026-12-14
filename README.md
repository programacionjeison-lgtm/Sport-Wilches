# 🏀 Sport-Wilches — Tienda de artículos deportivos

Tienda en línea (e-commerce) de artículos deportivos, desarrollada como proyecto de grado.
Permite explorar productos, filtrarlos por categoría, buscarlos, agregarlos a un carrito
de compras y completar un pedido con datos de envío, previamente iniciando sesión.

## ✨ Funcionalidades

- 📦 **Catálogo de productos** por categoría (Fútbol, Boxeo, Tenis, Ciclismo, etc.)
- 🔎 **Búsqueda** de productos por nombre
- 🗂️ **Filtro** por categoría
- 🛒 **Carrito de compras** con cantidades, subtotales y total en pesos colombianos (COP)
- 💾 El carrito **persiste** aunque se recargue la página (localStorage)
- 👤 **Registro e inicio de sesión** con contraseñas encriptadas y token JWT (backend)
- 📧 **Correo de confirmación** de registro enviada automáticamente al email del usuario
- 💳 **Pasarela de pagos con Wompi** (tarjeta, PSE, Nequi...) en modo de pruebas: pedido "Pendiente de pago" → enlace de pago → confirmación del pago con la API de Wompi → el pedido pasa a "Pagado" y se descuenta el inventario
- 📜 **Historial de pedidos** guardado en la base de datos, leído desde la API
- 📍 **Tracking de pedidos**: página pública para consultar el estado de envío de cualquier pedido por su número (6 dígitos), sin necesidad de iniciar sesión
- 🗺️ **Cronograma de envío**: línea de tiempo con los eventos del pedido (recibido, pagado, en proceso, enviado, en tránsito, entregado)
- 🚚 **Panel de administración**: vista para el admin con todos los pedidos, donde puede asignar transportista, número de guía, fecha estimada y agregar eventos al cronograma
- 📧 **Correo de notificación**: el cliente recibe un email automático cuando el admin actualiza el tracking de su pedido
- 👤 **Sistema de roles**: usuarios `cliente` (compra y ve sus pedidos) y `admin` (gestiona tracking de envíos)
- 🔒 **Ruta protegida**: el checkout requiere sesión iniciada
- 🧾 **Checkout** con datos de envío y número de pedido de confirmación
- 📜 **Historial de pedidos**: cada usuario ve sus compras anteriores en "Mis pedidos"
- 🧭 Página **404** para rutas inexistentes

## 🛠️ Tecnologías utilizadas

| Tecnología | Uso en el proyecto |
|---|---|
| [React 19](https://react.dev) | Biblioteca para construir la interfaz |
| [Vite](https://vite.dev) | Herramienta de desarrollo y compilación |
| [React Router 7](https://reactrouter.com) | Navegación entre páginas |
| [Tailwind CSS 4](https://tailwindcss.com) | Estilos de la interfaz |
| [Express 5](https://expressjs.com) | Backend: API REST de productos y usuarios |
| [MongoDB + Mongoose](https://mongoosejs.com) | Base de datos de productos y usuarios |
| [JWT](https://jwt.io) | Autenticación con tokens (en el backend) |
| Context API + localStorage | Sesión del usuario y carrito persistentes |

## 🚀 Cómo ejecutar el proyecto

Requiere tener instalado [Node.js](https://nodejs.org) (versión 18 o superior).

```bash
# 1. Instalar las dependencias del frontend
npm install

# 2. Iniciar el servidor de desarrollo del frontend
npm run dev
```

Luego abre en el navegador: http://localhost:5173

### Backend (API real)

El backend vive en la carpeta `backend/` y usa Node.js, Express y MongoDB Atlas.

```bash
# 1. Instalar las dependencias del backend
cd backend
npm install

# 2. Configurar las variables de entorno
#    (copia backend/.env.example como backend/.env y pon tu MONGO_URI)

# 3. Cargar los productos de ejemplo en la base de datos
npm run seed

# 4. Iniciar el backend en otra terminal
npm run dev
```

El backend corre en http://localhost:4000 y el frontend lo consume
automáticamente gracias a la variable `VITE_API_URL` del archivo `.env`
(copia `.env.example` como `.env` en la raíz del proyecto).

### Otros comandos útiles

```bash
npm run build    # Genera la versión de producción en la carpeta dist/
npm run preview  # Sirve localmente la versión de producción
npm run lint     # Revisa errores de estilo y código con ESLint
```

## 📁 Estructura del proyecto

```
mi-tienda/
├── backend/             # API REST (Express + MongoDB)
│   ├── models/          # Esquemas de la base de datos (Product, User)
│   ├── routes/          # Endpoints de la API (products, users)
│   ├── scripts/         # Carga de datos de ejemplo (seed)
│   └── server.js        # Punto de entrada del servidor
├── public/              # Imágenes y archivos estáticos
└── src/                 # Frontend (React)
    ├── components/      # Componentes reutilizables (Navbar, ProductCard, ProtectedRoute)
    ├── context/         # Contextos globales (sesión de usuario, carrito)
    ├── data/            # Datos de ejemplo locales (ya no se usa, se conserva de referencia)
    ├── pages/           # Una carpeta por pantalla: Home, Cart, Checkout, Login...
    ├── services/        # Comunicación con la API del backend
    └── utils/           # Funciones de utilidad compartidas (formato de precios)
```

## 📦 Tracking de pedidos y panel de administración

### Tracking público (cliente)

Cualquier persona puede consultar el estado de envío de un pedido sin iniciar sesión:

```
GET /api/orders/:numero/tracking
```

Desde la web, la ruta es `/pedido/:numero/tracking`. Se accede desde "Mis pedidos" → "Ver tracking" en cada tarjeta, o directamente con el número de pedido (6 dígitos) que llega en el correo de confirmación de compra.

### Panel de administración (solo admin)

Ruta protegida `/admin/pedidos` donde el administrador puede:

- Ver todos los pedidos de todos los clientes
- Asignar transportista, número de guía, fecha estimada y URL de tracking
- Agregar eventos al cronograma de envío (ej. "Paquete despachado", "En tránsito")
- Cambiar el estado del pedido (ej. de "Pagado" a "Enviado")

Cuando el admin guarda un cambio, el cliente recibe automáticamente un correo de notificación con el nuevo estado y un enlace al seguimiento completo.

### Roles de usuario

El modelo `User` tiene un campo `rol` que puede ser `'cliente'` (por defecto) o `'admin'`. Para crear un administrador, registra una cuenta normalmente y luego ejecuta:

```bash
# Desde la carpeta backend/
node scripts/set-admin.js tu-correo@ejemplo.com
```

Esto cambiará el rol de ese usuario a `admin`, permitiéndole acceder al panel de administración.

### Variables de entorno necesarias (backend)

Además de las ya existentes, el tracking y los correos de notificación requieren:

| Variable | Descripción |
|---|---|
| `MONGO_URI` | Conexión a MongoDB Atlas |
| `JWT_SECRET` | Secreto para firmar los tokens de sesión |
| `FRONTEND_URL` | URL del frontend (para enlaces en correos) |
| `GMAIL_USER` | Correo que envía las notificaciones (Gmail) |
| `GMAIL_APP_PASSWORD` | Contraseña de aplicación de 16 caracteres de Gmail |
| `SMTP_FROM` | Correo remitente (opcional, por defecto usa `GMAIL_USER`) |
| `GOOGLE_CLIENT_ID` | ID de cliente de Google para login con Google |

Copia `.env.example` como `.env` y completa los valores antes de iniciar el backend.

## 🧭 Próximos pasos

- [x] Respetar el inventario (stock) al agregar productos al carrito
- [x] Guardar los pedidos realizados en la base de datos e historial para el usuario
- [x] Conectar el frontend con el backend (API real) y base de datos
- [x] Autenticación segura con contraseñas encriptadas (bcrypt + JWT)
- [x] Tracking de pedidos y panel de administración para el envío
- [ ] Pruebas automatizadas

## 👤 Autor

**Proyecto de grado** — *Sport-Wilches*
**Jeison Rodriguez**
**Aprendiz SENA** - *ADSO*