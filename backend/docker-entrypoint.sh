#!/bin/sh
set -e

rm -f bootstrap/cache/*.php
php artisan package:discover --ansi
php artisan migrate --force
php artisan db:seed --class=ProductSeeder --force
php artisan l5-swagger:generate || true

exec "$@"
