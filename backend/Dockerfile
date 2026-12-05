# ==========================================
# Etapa 1: Instalación de dependencias PHP con Composer
# ==========================================
FROM composer:2 AS vendor
WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --no-plugins \
    --no-scripts \
    --prefer-dist \
    --optimize-autoloader

# ==========================================
# Etapa 2: Runtime ligero PHP-FPM sobre Alpine
# ==========================================
FROM php:8.4-fpm-alpine AS runtime
WORKDIR /var/www/html

# Instalar dependencias de compilación, compilar extensiones y limpiar build-deps
RUN apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
        oniguruma-dev \
        libxml2-dev \
    && apk add --no-cache \
        oniguruma \
        libxml2 \
    && docker-php-ext-install -j$(nproc) \
        pdo_mysql \
        mbstring \
        xml \
    && apk del .build-deps \
    && rm -rf /var/cache/apk/* /tmp/*

# Copiar código fuente de Laravel y únicamente la carpeta vendor/ de la etapa anterior
COPY . .
COPY --from=vendor /app/vendor ./vendor

# Permisos mínimos seguros para storage y caché
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

USER www-data

EXPOSE 9000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["php-fpm"]