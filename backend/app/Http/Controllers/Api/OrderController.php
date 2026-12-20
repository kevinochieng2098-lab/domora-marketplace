<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->orders()->with('items')->latest()->paginate(12));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'delivery_name' => ['required', 'string', 'max:160'],
            'delivery_phone' => ['required', 'string', 'max:30'],
            'delivery_address' => ['required', 'string', 'max:500'],
            'payment_method' => ['required', Rule::in(['mpesa', 'airtel_money', 'visa', 'mastercard', 'bank_transfer'])],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.listing_id' => ['required', 'integer', 'distinct', 'exists:listings,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $order = DB::transaction(function () use ($data, $request): Order {
            $ids = collect($data['items'])->pluck('listing_id');
            $listings = Listing::query()
                ->whereIn('id', $ids)
                ->where('status', 'active')
                ->where('listing_type', 'product')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($listings->count() !== $ids->count()) {
                abort(422, 'One or more products are unavailable for online checkout.');
            }

            $subtotal = collect($data['items'])->sum(fn (array $item) => (float) $listings[$item['listing_id']]->price * $item['quantity']);
            $order = $request->user()->orders()->create([
                'code' => 'DM-'.Str::upper(Str::random(10)),
                'delivery_name' => $data['delivery_name'],
                'delivery_phone' => $data['delivery_phone'],
                'delivery_address' => $data['delivery_address'],
                'subtotal' => $subtotal,
                'delivery_fee' => 0,
                'total' => $subtotal,
                'payment_method' => $data['payment_method'],
                'status' => 'pending_payment',
            ]);

            foreach ($data['items'] as $item) {
                $listing = $listings[$item['listing_id']];
                $order->items()->create([
                    'listing_id' => $listing->id,
                    'title' => $listing->title,
                    'unit_price' => $listing->price,
                    'quantity' => $item['quantity'],
                ]);
            }

            return $order->load('items');
        });

        return response()->json([
            'order' => $order,
            'message' => 'Order created and awaiting payment provider configuration.',
        ], 201);
    }
}
