<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;

class ProductController extends Controller
{
    #[OA\Get(
        path: '/api/products',
        summary: 'Listar catálogo público de productos activos',
        tags: ['Productos'],
        responses: [
            new OA\Response(response: 200, description: 'Listado de productos'),
        ]
    )]
    public function index(): JsonResponse
    {
        $products = Product::where('is_active', true)->latest()->get();

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    #[OA\Get(
        path: '/api/products/{id}',
        summary: 'Obtener detalle de un producto',
        tags: ['Productos'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Detalle del producto'),
            new OA\Response(response: 404, description: 'Producto no encontrado'),
        ]
    )]
    public function show(Product $product): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }

    #[OA\Post(
        path: '/api/products',
        summary: 'Crear un nuevo producto (requiere JWT)',
        security: [['bearerAuth' => []]],
        tags: ['Productos'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'sku', 'price', 'stock'],
                properties: [
                    new OA\Property(property: 'name', type: 'string', example: 'Webcam Full HD'),
                    new OA\Property(property: 'sku', type: 'string', example: 'TECH-099'),
                    new OA\Property(property: 'description', type: 'string', example: 'Cámara 1080p con micrófono integrado'),
                    new OA\Property(property: 'price', type: 'number', format: 'float', example: 59.99),
                    new OA\Property(property: 'stock', type: 'integer', example: 20),
                    new OA\Property(property: 'is_active', type: 'boolean', example: true),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Producto creado'),
            new OA\Response(response: 401, description: 'No autenticado'),
            new OA\Response(response: 422, description: 'Error de validación'),
        ]
    )]
    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = Product::create($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Producto creado correctamente.',
            'data' => $product,
        ], 201);
    }

    #[OA\Put(
        path: '/api/products/{id}',
        summary: 'Actualizar un producto existente (requiere JWT)',
        security: [['bearerAuth' => []]],
        tags: ['Productos'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'name', type: 'string', example: 'Webcam Full HD Pro'),
                    new OA\Property(property: 'price', type: 'number', format: 'float', example: 64.99),
                    new OA\Property(property: 'stock', type: 'integer', example: 18),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Producto actualizado'),
            new OA\Response(response: 401, description: 'No autenticado'),
            new OA\Response(response: 404, description: 'Producto no encontrado'),
        ]
    )]
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Producto actualizado correctamente.',
            'data' => $product->fresh(),
        ]);
    }

    #[OA\Delete(
        path: '/api/products/{id}',
        summary: 'Eliminar un producto (requiere JWT)',
        security: [['bearerAuth' => []]],
        tags: ['Productos'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Producto eliminado'),
            new OA\Response(response: 401, description: 'No autenticado'),
            new OA\Response(response: 404, description: 'Producto no encontrado'),
        ]
    )]
    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Producto eliminado correctamente.',
        ]);
    }
}