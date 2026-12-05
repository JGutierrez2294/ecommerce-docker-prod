<?php

namespace App\Http\Controllers;

use OpenApi\Attributes as OA;

#[OA\Info(
    version: '1.0.0',
    title: 'E-Commerce API Segura (Laravel 12 + JWT + Stripe)',
    description: 'API RESTful para gestión de clientes, catálogo de productos, órdenes de compra y pagos seguros con Stripe.'
)]
#[OA\Server(
    url: 'http://127.0.0.1:8000',
    description: 'Servidor Local de Desarrollo'
)]
#[OA\SecurityScheme(
    securityScheme: 'bearerAuth',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
    description: 'Pega aquí únicamente tu token JWT obtenido en /api/auth/login'
)]
abstract class Controller
{
    //
}
