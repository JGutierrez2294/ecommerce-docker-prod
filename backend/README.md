# E-Commerce API Segura (Laravel 12 + JWT + Stripe + Swagger)

API RESTful segura para un sistema de comercio electrónico desarrollada en **Laravel 12** con **MySQL**, autenticación basada en tokens **JWT**, procesamiento de pagos mediante **Stripe** y documentación interactiva completa con **Swagger / OpenAPI 3.0**.

## Tecnologías utilizadas

- **Framework:** Laravel 12 (PHP 8.2+)
- **Base de datos:** MySQL (`users`, `products`, `orders`, `order_items`, `payments`)
- **Autenticación:** JWT (`php-open-source-saver/jwt-auth`)
- **Pasarela de pagos:** Stripe (`stripe/stripe-php`)
- **Documentación API:** Swagger / OpenAPI 3.0 (`darkaonline/l5-swagger`)
- **Validaciones y errores:** Form Requests de Laravel y respuestas JSON consistentes

## Requisitos previos

- PHP 8.2 o superior
- Composer
- MySQL 8+ (por ejemplo, DBngin, XAMPP o MySQL nativo)
- Cuenta gratuita de Stripe en modo de prueba (*Test Mode*)

## Instrucciones de instalación y configuración

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/JGutierrez2294/ecommerce-api-laravel.git](https://github.com/JGutierrez2294/ecommerce-api-laravel.git)
   cd ecommerce-api-laravel

```

2. **Instalar dependencias:**
```bash
composer install

```


3. **Configurar variables de entorno:**
```bash
cp .env.example .env

```


Edita el archivo `.env` con tus credenciales de MySQL y tus llaves de prueba de Stripe (`pk_test_...` y `sk_test_...`):
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ecommerce_api
DB_USERNAME=root
DB_PASSWORD=

STRIPE_KEY=pk_test_tu_llave_publica
STRIPE_SECRET=sk_test_tu_llave_secreta
STRIPE_CURRENCY=usd

L5_SWAGGER_GENERATE_ALWAYS=true

```


4. **Generar clave de aplicación y secreto JWT:**
```bash
php artisan key:generate
php artisan jwt:secret

```


5. **Ejecutar migraciones y seeders con productos de ejemplo:**
```bash
php artisan migrate --seed

```


6. **Generar documentación OpenAPI (Swagger):**
```bash
php artisan l5-swagger:generate

```


7. **Iniciar el servidor de desarrollo:**
```bash
php artisan serve

```



## Documentación interactiva (Swagger UI)

Una vez iniciado el servidor, abre en tu navegador:

* **Swagger UI:** `http://127.0.0.1:8000/api/documentation`

Para probar los endpoints protegidos desde Swagger UI:

1. Registra un usuario en `POST /api/auth/register` (o inicia sesión en `POST /api/auth/login`) y copia el valor de `access_token`.
2. Haz clic en el botón **Authorize** (arriba a la derecha), pega el token y confirma.
3. Para probar pagos en modo *Test* con Stripe, envía `"payment_method": "pm_card_visa"` en `POST /api/payments/charge`.

## Lista de endpoints

| Módulo | Método | Endpoint | Acceso | Descripción |
| --- | --- | --- | --- | --- |
| Autenticación | `POST` | `/api/auth/register` | Público | Registra un nuevo cliente y devuelve token JWT |
| Autenticación | `POST` | `/api/auth/login` | Público | Inicia sesión y devuelve token JWT |
| Autenticación | `GET` | `/api/auth/me` | JWT | Devuelve el perfil del usuario autenticado |
| Autenticación | `POST` | `/api/auth/logout` | JWT | Cierra sesión e invalida el token JWT |
| Productos | `GET` | `/api/products` | Público | Lista el catálogo de productos activos |
| Productos | `GET` | `/api/products/{id}` | Público | Muestra el detalle de un producto específico |
| Productos | `POST` | `/api/products` | JWT | Crea un nuevo producto |
| Productos | `PUT` | `/api/products/{id}` | JWT | Actualiza un producto existente |
| Productos | `DELETE` | `/api/products/{id}` | JWT | Elimina un producto |
| Órdenes | `GET` | `/api/orders` | JWT | Consulta el historial de compras del usuario autenticado |
| Órdenes | `GET` | `/api/orders/{id}` | JWT | Muestra el detalle de una orden propia |
| Órdenes | `POST` | `/api/orders` | JWT | Crea una orden validando y descontando stock en transacción |
| Pagos (Stripe) | `POST` | `/api/payments/charge` | JWT | Procesa el pago de una orden con Stripe y actualiza su estado |

```

`[https://github.com/JGutierrez2294/ecommerce-api-laravel](https://github.com/JGutierrez2294/ecommerce-api-laravel)`.

```