<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProcessPaymentRequest;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use OpenApi\Attributes as OA;
use Stripe\Exception\ApiErrorException;
use Stripe\PaymentIntent;
use Stripe\Stripe;

class PaymentController extends Controller
{
    #[OA\Post(
        path: '/api/payments/charge',
        summary: 'Procesar pago de una orden con Stripe',
        security: [['bearerAuth' => []]],
        tags: ['Pagos (Stripe)'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['order_id'],
                properties: [
                    new OA\Property(property: 'order_id', type: 'integer', example: 1),
                    new OA\Property(property: 'payment_method', type: 'string', example: 'pm_card_visa'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Pago procesado exitosamente con Stripe'),
            new OA\Response(response: 400, description: 'Orden ya pagada o error de Stripe'),
            new OA\Response(response: 403, description: 'Orden no pertenece al usuario'),
        ]
    )]
    public function charge(ProcessPaymentRequest $request): JsonResponse
    {
        $order = Order::findOrFail($request->validated()['order_id']);

        if ($order->user_id !== auth('api')->id()) {
            return response()->json([
                'success' => false,
                'message' => 'No tienes permiso para pagar esta orden.',
            ], 403);
        }

        if ($order->status === 'paid') {
            return response()->json([
                'success' => false,
                'message' => 'Esta orden ya se encuentra pagada.',
            ], 400);
        }

        try {
            Stripe::setApiKey(env('STRIPE_SECRET'));

            $currency = env('STRIPE_CURRENCY', 'usd');
            $paymentMethod = $request->validated()['payment_method'] ?? 'pm_card_visa';

            $intent = PaymentIntent::create([
                'amount' => (int) round($order->total * 100),
                'currency' => $currency,
                'payment_method' => $paymentMethod,
                'confirm' => true,
                'automatic_payment_methods' => [
                    'enabled' => true,
                    'allow_redirects' => 'never',
                ],
                'metadata' => [
                    'order_id' => $order->id,
                    'user_id' => $order->user_id,
                ],
            ]);

            $payment = Payment::create([
                'order_id' => $order->id,
                'user_id' => auth('api')->id(),
                'stripe_payment_intent_id' => $intent->id,
                'amount' => $order->total,
                'currency' => $currency,
                'status' => $intent->status,
                'payment_method' => $paymentMethod,
            ]);

            if ($intent->status === 'succeeded') {
                $order->update(['status' => 'paid']);
            }

            return response()->json([
                'success' => true,
                'message' => 'Pago procesado correctamente con Stripe.',
                'data' => [
                    'payment' => $payment,
                    'order' => $order->fresh(),
                ],
            ], 201);
        } catch (ApiErrorException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al procesar el pago en Stripe.',
                'error' => $e->getMessage(),
            ], 400);
        }
    }
}