# E-commerce en Producción con Docker Multi-stage (Next.js 16 + Laravel 12 + Nginx + MySQL 8)

## Descripción general del proyecto

Este repositorio contiene el entorno de producción contenerizado para el ecosistema **TechStore**, orquestado con **Docker** y **Docker Compose** para levantar con un solo comando tres capas desacopladas:

- **Frontend:** Aplicación web en **Next.js 16+** (App Router + TypeScript + Tailwind CSS).
- **Backend:** API REST en **Laravel 12** (PHP-FPM + JWT + Stripe + Swagger/OpenAPI) servida detrás de **Nginx** como proxy inverso.
- **Base de datos:** **MySQL 8.0** aislada dentro de la red privada de Docker con volumen persistente y script de inicialización SQL.

El enfoque principal del proyecto es reducir el tamaño final de las imágenes, acelerar los tiempos de construcción mediante el caché de capas y disminuir la superficie de ataque usando imágenes Alpine, builds multi-stage y usuarios sin privilegios `root`.

## Arquitectura de contenedores

Todos los contenedores se comunican a través de la red bridge privada `ecommerce_net`. Solo el frontend (`:3000`) y el proxy Nginx (`:8000`) se exponen al host; tanto PHP-FPM (`:9000`) como MySQL (`:3306`) permanecen aislados internamente.

```text
Navegador (Host)
   ├── http://localhost:3000 ──▶ [ecommerce_frontend] Next.js 16 (node:20-alpine :3000)
   │                                  └── API_BASE_URL=http://nginx/api ──┐
   └── http://localhost:8000 ──▶ [ecommerce_nginx] Nginx Proxy (nginx:1.27-alpine :80)
                                      └── FastCGI (:9000) ──▶ [ecommerce_backend] Laravel PHP-FPM (php:8.4-fpm-alpine)
                                                                   └── Red interna (:3306, NO expuesto al host)
                                                                              │
                                                                              ▼
                                                              [ecommerce_mysql] MySQL 8.0
                                                                ├── Volumen: mysql_data -> /var/lib/mysql
                                                                └── Init SQL: ./docker/mysql -> /docker-entrypoint-initdb.d

Estructura del repositorio

| Servicio | Contenedor | Imagen base | Puerto interno | Puerto en host | Rol en la arquitectura |
|---|---|---|---|---|---|
| frontend | `ecommerce_frontend` | `node:20-alpine` | 3000 | 3000 | Sirve la tienda Next.js en producción (`next start`) y consulta la API por red interna. |
| nginx | `ecommerce_nginx` | `nginx:1.27-alpine` | 80 | 8000 | Proxy inverso HTTP, sirve `backend/public` y reenvía peticiones `.php` a `backend:9000`. |
| backend | `ecommerce_backend` | `php:8.4-fpm-alpine` | 9000 | Ninguno (interno) | Ejecuta la API Laravel con PHP-FPM, migraciones, seeders y generación de Swagger. |
| mysql | `ecommerce_mysql` | `mysql:8.0` | 3306 | Ninguno (interno) | Base de datos relacional con healthcheck y volumen persistente `mysql_data`. |

Decisiones técnicas en cada Dockerfile
1. Frontend — frontend/Dockerfile
Multi-stage en 4 etapas (deps → builder → prod-deps → runner): Separa la compilación (next build) del entorno final de ejecución para que el contenedor de producción no cargue herramientas ni dependencias de desarrollo.

Imagen base node:20-alpine: Reduce considerablemente el peso frente a imágenes Debian estándar.

Optimización del caché de capas: Se copian primero únicamente package.json y package-lock.json antes de ejecutar npm ci. Si el código fuente cambia pero las dependencias no, Docker reutiliza la capa en caché.

Contenedor mínimo para next start: La etapa runner copia únicamente .next, public, package.json, next.config.ts y los node_modules instalados con npm ci --omit=dev.

Seguridad: Se crea y ejecuta el proceso con el usuario sin privilegios nextjs (UID 1001) en lugar de root.

2. Backend — backend/Dockerfile
Multi-stage en 2 etapas (vendor → runtime): La etapa vendor usa composer:2 copiando primero composer.json y composer.lock para instalar dependencias con --no-dev --optimize-autoloader. Composer no se incluye en la imagen final; solo se copia la carpeta vendor/.

Imagen base php:8.4-fpm-alpine (PHP 8.2+): Compatible con Laravel 12 y los paquetes JWT/Stripe/Swagger del proyecto.

Extensiones requeridas y limpieza de capas: Las extensiones openssl, tokenizer, ctype y json vienen compiladas en el núcleo de la imagen Alpine; además se compilan pdo_mysql, mbstring y xml en una sola capa RUN, eliminando inmediatamente las dependencias temporales de compilación (apk del .build-deps) para mantener la imagen liviana.

Aislamiento de caché y seguridad: .dockerignore excluye bootstrap/cache/*.php para evitar conflictos con paquetes de desarrollo (--no-dev), docker-entrypoint.sh regenera package:discover, corre migraciones y seeders al iniciar, y el proceso corre bajo el usuario no-root www-data.

3. Base de datos — mysql:8.0 (en docker-compose.yml)
Aislamiento de red: El puerto 3306 no se publica al host (ports omitido intencionalmente), por lo que solo el backend dentro de ecommerce_net puede conectarse.

Persistencia e inicialización: Los datos sobreviven a reinicios gracias al volumen mysql_data:/var/lib/mysql, y ./docker/mysql/01-init.sql se monta en /docker-entrypoint-initdb.d/.

Healthcheck: mysqladmin ping garantiza que el contenedor backend espere hasta que MySQL esté listo (condition: service_healthy).


/Variables de entorno (.env.example)

| Variable | Uso | Descripción |
|---|---|---|
| `MYSQL_ROOT_PASSWORD` | MySQL | Contraseña del usuario root de MySQL y del healthcheck. |
| `MYSQL_DATABASE` | MySQL / Backend | Nombre de la base de datos (`ecommerce_api`). |
| `MYSQL_USER` | MySQL / Backend | Usuario de aplicación para las conexiones de Laravel. |
| `MYSQL_PASSWORD` | MySQL / Backend | Contraseña del usuario de aplicación en MySQL. |
| `APP_NAME`, `APP_ENV`, `APP_DEBUG`, `APP_URL` | Backend | Configuración de entorno de Laravel en modo producción. |
| `APP_KEY` | Backend | Clave de cifrado de Laravel (`base64:...`). |
| `JWT_SECRET` | Backend | Clave secreta para firmar y verificar tokens JWT. |
| `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_CURRENCY` | Backend | Llaves de prueba de Stripe (`pk_test_...`, `sk_test_...`) y moneda (`usd`). |

Instrucciones para ejecutar el ecosistema
Requisitos previos
Docker y Docker Compose instalados (por ejemplo, Docker Desktop).

Puertos 3000 y 8000 libres en tu equipo.

Pasos
Clonar el repositorio:

Bash
git clone [https://github.com/JGutierrez2294/ecommerce-docker-prod.git](https://github.com/JGutierrez2294/ecommerce-docker-prod.git)
cd ecommerce-docker-prod
Crear el archivo .env a partir de .env.example y colocar tus valores reales de APP_KEY, JWT_SECRET y Stripe:

Bash
cp .env.example .env
Construir las imágenes multi-stage y levantar todos los servicios:

Bash
docker compose up --build -d
Verificar que todos los contenedores estén activos y saludables:

Bash
docker compose ps
Probar el ecosistema en el navegador:

Frontend Next.js (TechStore): http://localhost:3000

API Productos (JSON): http://localhost:8000/api/products

Documentación Swagger UI: http://localhost:8000/api/documentation

Consultar logs o detener el ecosistema (conservando los datos en el volumen de MySQL):

Bash
docker compose logs -f
docker compose down