# TechStore — Frontend E-commerce (Next.js 16 + Laravel 12 + Stripe)

Este proyecto es el frontend de **TechStore**, una tienda en línea hecha con **Next.js 16 (App Router)** y **TypeScript** que consume la API REST de e-commerce desarrollada en **Laravel 12 + JWT + Stripe + Swagger**.

La aplicación cubre todo el flujo de compra de punta a punta: ver el catálogo público, revisar el detalle de un producto, crear una cuenta o iniciar sesión, armar el carrito, generar una orden en MySQL, pagar en modo de prueba con Stripe y consultar el historial de compras. Todo se construyó buscando buen rendimiento en **Web Vitals** y manteniendo el token de sesión fuera del alcance del navegador.

## Stack utilizado

- **Next.js 16+ (App Router)** y **TypeScript**
- **Tailwind CSS v4**
- **Server Components** para lecturas desde el servidor (`fetch` en `lib/api.ts`)
- **Server Actions** (`'use server'`) para mutaciones asíncronas (registro, login, logout, creación de orden y pago con Stripe)
- **Backend conectado:** API REST en Laravel 12 (`https://github.com/JGutierrez2294/ecommerce-api-laravel`)

## Estructura del proyecto

```text
ecommerce-frontend-nextjs/
├── app/
│   ├── actions/
│   │   ├── auth.ts              # Server Actions de registro, login y logout (cookie httpOnly)
│   │   └── checkout.ts          # Server Action para crear orden, cobrar en Stripe y revalidar
│   ├── checkout/
│   │   ├── loading.tsx          # Estado de carga para el checkout
│   │   └── page.tsx             # Carrito, resumen y pago con Stripe
│   ├── login/page.tsx           # Formulario de inicio de sesión
│   ├── register/page.tsx        # Formulario de registro de usuario
│   ├── orders/page.tsx          # Historial protegido de compras (envuelto en <Suspense>)
│   ├── products/[id]/page.tsx   # Vista de detalle de producto
│   ├── error.tsx                # Manejo de errores del segmento con botón de reintento
│   ├── globals.css              # Importación de Tailwind CSS
│   ├── layout.tsx               # Navbar con sesión desde servidor y contador del carrito
│   ├── loading.tsx              # Estado de carga del catálogo
│   └── page.tsx                 # Catálogo público (envuelto en <Suspense>)
├── components/
│   ├── AddToCartButton.tsx      # Botón para agregar al carrito
│   ├── CartBadgeLink.tsx        # Contador de ítems en la barra superior
│   ├── CartProvider.tsx         # Estado local del carrito con Context API y localStorage
│   ├── CheckoutClient.tsx       # Control de cantidades, botón de pago y pantalla de confirmación
│   ├── OrdersList.tsx           # Server Component que lista las órdenes del usuario
│   └── ProductGrid.tsx          # Server Component que carga y renderiza los productos
├── lib/api.ts                   # Funciones tipadas de fetch hacia Laravel y lectura de cookie
├── docs/evidence/               # Evidencias: Swagger, flujo de compra y reporte Lighthouse
├── .env.example                 # Variables de entorno necesarias
└── next.config.ts               # Configuración de Next.js 16

Variables de entorno (.env.example)
Para apuntar el frontend a la API local de Laravel solo hace falta configurar .env.local tomando como base .env.example:

Fragmento de código
API_BASE_URL=[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)
API_BASE_URL: URL base del backend en Laravel 12 desde donde se consultan productos, usuarios, órdenes y pagos.

Cómo correr el proyecto en local
Antes de levantar el frontend, asegúrate de tener corriendo MySQL y el backend ecommerce-api-laravel en http://127.0.0.1:8000 (php artisan serve) con los productos sembrados.

Clonar el repositorio y entrar a la carpeta:

Bash
git clone [https://github.com/JGutierrez2294/ecommerce-frontend-nextjs.git](https://github.com/JGutierrez2294/ecommerce-frontend-nextjs.git)
cd ecommerce-frontend-nextjs
Instalar dependencias:

Bash
npm install
Crear el archivo .env.local a partir del ejemplo:

Bash
cp .env.example .env.local
Compilar y arrancar en modo producción (necesario para medir Lighthouse con datos reales):

Bash
npm run build
npm start
Si solo vas a hacer pruebas rápidas en desarrollo, también puedes ejecutar npm run dev.

Abrir http://localhost:3000 en el navegador.

Rutas implementadas
## Rutas implementadas

| Sección | Ruta | Acceso | Qué hace |
|---|---|---|---|
| Catálogo | `/` | Pública | Lista los productos activos desde la API dentro de `<Suspense>` y permite agregarlos al carrito. |
| Catálogo | `/products/[id]` | Pública | Muestra SKU, descripción, precio y stock disponible de un producto puntual. |
| Autenticación | `/register` | Pública | Registra al usuario en `/api/auth/register` y guarda el JWT en una cookie `httpOnly`. |
| Autenticación | `/login` | Pública | Inicia sesión en `/api/auth/login` y guarda el JWT en la cookie `httpOnly`. |
| Checkout | `/checkout` | Pública (pago requiere sesión) | Muestra los productos del carrito local, permite cambiar cantidades o quitar ítems, crea la orden en `/api/orders` y procesa el cobro con Stripe (`/api/payments/charge` usando `pm_card_visa`). |
| Historial | `/orders` | Protegida | Si no hay sesión redirige a `/login`. Lista las órdenes del usuario con sus productos, total y referencia de pago de Stripe. |

Endpoints de la API Laravel consumidos
GET /api/products y GET /api/products/{id} — Catálogo y detalle en Server Components (lib/api.ts).

POST /api/auth/register, POST /api/auth/login, GET /api/auth/me y POST /api/auth/logout — Gestión de sesión en app/actions/auth.ts y lib/api.ts.

POST /api/orders y POST /api/payments/charge — Creación de orden y cobro con Stripe en app/actions/checkout.ts.

GET /api/orders — Historial de compras en components/OrdersList.tsx.

Seguridad, rendimiento y resiliencia
Sesión en cookie httpOnly: El JWT se guarda desde el servidor en app/actions/auth.ts con httpOnly: true y sameSite: 'lax', evitando exponerlo en localStorage.

Estados de carga (loading.tsx): Implementados en app/loading.tsx (catálogo) y app/checkout/loading.tsx (checkout) con skeletons para mantener estable el layout (CLS).

Streaming con <Suspense>: Tanto <ProductGrid /> en / como <OrdersList /> en /orders cargan dentro de <Suspense> para no bloquear el primer pintado de la página.

Manejo de errores (error.tsx): app/error.tsx captura cualquier fallo al conectar con la API y ofrece un botón de reintento (reset()).

Datos siempre al día tras mutaciones: Al confirmar el pago en app/actions/checkout.ts, se ejecutan revalidatePath('/'), revalidatePath('/orders') y revalidatePath('/checkout') para actualizar el stock y el historial al instante.

Auditoría Lighthouse: Ejecutada en una ventana de incógnito de Chrome sobre el build de producción (npm run build && npm start) evaluando Performance, Accessibility, Best Practices y SEO.

Evidencias
Los archivos de evidencia están guardados dentro de docs/evidence/:

Endpoints consumidos desde Swagger UI: ./docs/evidence/swagger.png

Prueba del flujo completo de compra (catálogo, carrito, pago con Stripe e historial): ./docs/evidence/flujo-compra.png

Reporte de rendimiento Lighthouse: ./docs/evidence/lighthouse.pdf