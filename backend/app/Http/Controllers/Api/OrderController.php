<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class OrderController extends Controller
{
    #[OA\Get(
        path: '/api/orders',
        summary: 'Consultar historial de compras del usuario autenticado',
        security: [['bearerAuth' => []]],
        tags: ['Órdenes'],
        responses: [
            new OA\Response(response: 200, description: 'Historial de órdenes del usuario'),
            new OA\Response(response: 401, description: 'No autenticado'),
        ]
    )]
    public function index(): JsonResponse
    {
        $orders = auth('api')->user()
            ->orders()
            ->with(['items.product', 'payment'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    #[OA\Get(
        path: '/api/orders/{id}',
        summary: 'Consultar detalle de una orden propia',
        security: [['bearerAuth' => []]],
        tags: ['Órdenes'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Detalle de la orden'),
            new OA\Response(response: 403, description: 'No autorizado'),
            new OA\Response(response: 404, description: 'Orden no encontrada'),
        ]
    )]
    public function show(Order $order): JsonResponse
    {
        if ($order->user_id !== auth('api')->id()) {
            return response()->json([
                'success' => false,
                'message' => 'No tienes permiso para ver esta orden.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $order->load(['items.product', 'payment']),
        ]);
    }

    #[OA\Post(
        path: '/api/orders',
        summary: 'Crear una nueva orden de compra',
        security: [['bearerAuth' => []]],
        tags: ['Órdenes'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['items'],
                properties: [
                    new OA\Property(
                        property: 'items',
                        type: 'array',
                        items: new OA\Items(
                            type: 'object',
                            required: ['product_id', 'quantity'],
                            properties: [
                                new OA\Property(property: 'product_id', type: 'integer', example: 1),
                                new OA\Property(property: 'quantity', type: 'integer', example: 2),
                            ]
                        )
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Orden creada en estado pending'),
            new OA\Response(response: 400, description: 'Stock insuficiente'),
            new OA\Response(response: 401, description: 'No autenticado'),
        ]
    )]
    public function store(StoreOrderRequest $request): JsonResponse
    {
        try {
            $order = DB::transaction(function () use ($request) {
                $total = 0;
                $orderItemsData = [];

                foreach ($request->validated()['items'] as $item) {
                    $product = Product::lockForUpdate()->findOrFail($item['product_id']);

                    if ($product->stock < $item['quantity']) {
                        throw new \RuntimeException("Stock insuficiente para el producto: {$product->name}");
                    }

                    $subtotal = $product->price * $item['quantity'];
                    $total += $subtotal;

                    $orderItemsData[] = [
                        'product_id' => $product->id,
                        'quantity' => $item['quantity'],
                        'unit_price' => $product->price,
                        'subtotal' => $subtotal,
                    ];

                    $product->decrement('stock', $item['quantity']);
                }

                $order = Order::create([
                    'user_id' => auth('api')->id(),
                    'total' => $total,
                    'status' => 'pending',
                ]);

                $order->items()->createMany($orderItemsData);

                return $order->load('items.product');
            });

            return response()->json([
                'success' => true,
                'message' => 'Orden creada correctamente. Procede al pago con Stripe.',
                'data' => $order,
            ], 201);
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        }
    }
}