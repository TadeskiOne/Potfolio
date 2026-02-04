<?php

namespace Modules\Order\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Customer\Models\Customer;
use Modules\Order\Models\Order;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['customer', 'manager', 'items']);

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('id', 'like', "%{$search}%")
                    ->orWhereHas('customer', fn($c) => $c->where('name', 'like', "%{$search}%"));
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($customerId = $request->get('customer')) {
            $query->where('customer_id', $customerId);
        }

        if ($from = $request->get('from')) {
            $query->whereDate('created_at', '>=', $from);
        }

        if ($to = $request->get('to')) {
            $query->whereDate('created_at', '<=', $to);
        }

        $sortField = $request->get('sort', 'created_at');
        $sortDirection = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $orders = $query->paginate(15);

        return response()->json([
            'data' => $orders->map(fn($o) => $this->formatOrder($o)),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'shipping_address' => 'required|string',
            'shipping_method' => 'required|string',
            'payment_method' => 'required|string',
        ]);

        $order = Order::create([
            'customer_id' => $validated['customer_id'],
            'user_id' => $request->user()->id,
            'status' => 'new',
            'shipping_address' => $validated['shipping_address'],
            'shipping_method' => $validated['shipping_method'],
            'payment_method' => $validated['payment_method'],
            'payment_status' => 'pending',
            'subtotal' => 0,
            'shipping_cost' => 0,
            'discount' => 0,
            'total' => 0,
        ]);

        $subtotal = 0;
        foreach ($validated['items'] as $item) {
            $total = $item['quantity'] * $item['price'];
            $order->items()->create([
                'product_id' => $item['product_id'],
                'product_name' => \Modules\Product\Models\Product::find($item['product_id'])->name ?? '',
                'product_sku' => \Modules\Product\Models\Product::find($item['product_id'])->sku ?? '',
                'quantity' => $item['quantity'],
                'price' => $item['price'],
                'total' => $total,
            ]);
            $subtotal += $total;
        }

        $order->update([
            'subtotal' => $subtotal,
            'total' => $subtotal,
        ]);

        $order->history()->create([
            'user_id' => $request->user()->id,
            'status' => 'new',
            'comment' => 'Замовлення створено',
        ]);

        $this->updateCustomerStats($order->customer_id);

        return response()->json([
            'data' => $this->formatOrder($order->fresh(['customer', 'items', 'manager'])),
        ], 201);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['customer', 'manager', 'items.product', 'comments.user']);

        return response()->json([
            'data' => $this->formatOrderDetail($order),
        ]);
    }

    public function update(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'shipping_address' => 'sometimes|string',
            'shipping_method' => 'sometimes|string',
            'tracking_number' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $order->update($validated);

        return response()->json([
            'data' => $this->formatOrder($order),
        ]);
    }

    public function destroy(Order $order): JsonResponse
    {
        $order->delete();

        return response()->json(null, 204);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:' . implode(',', array_keys(Order::STATUSES)),
            'comment' => 'nullable|string|max:500',
        ]);

        $oldStatus = $order->status;
        $order->update(['status' => $validated['status']]);

        $order->history()->create([
            'user_id' => $request->user()->id,
            'status' => $validated['status'],
            'comment' => $validated['comment'] ?? "Статус змінено з {$oldStatus} на {$validated['status']}",
        ]);

        return response()->json([
            'data' => $this->formatOrder($order),
        ]);
    }

    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:orders,id',
            'status' => 'required|in:' . implode(',', array_keys(Order::STATUSES)),
        ]);

        $orders = Order::whereIn('id', $validated['ids'])->get();

        foreach ($orders as $order) {
            $oldStatus = $order->status;
            $order->update(['status' => $validated['status']]);
            $order->history()->create([
                'user_id' => $request->user()->id,
                'status' => $validated['status'],
                'comment' => "Масова зміна статусу з {$oldStatus} на {$validated['status']}",
            ]);
        }

        return response()->json([
            'message' => 'Статуси оновлено',
            'count' => count($validated['ids']),
        ]);
    }

    public function statuses(): JsonResponse
    {
        return response()->json([
            'data' => collect(Order::STATUSES)->map(fn($label, $value) => [
                'value' => $value,
                'label' => $label,
            ])->values(),
        ]);
    }

    public function history(Order $order): JsonResponse
    {
        $history = $order->history()->with('user')->get();

        return response()->json([
            'data' => $history->map(fn($h) => [
                'id' => $h->id,
                'status' => $h->status,
                'comment' => $h->comment,
                'user' => $h->user?->name ?? 'Система',
                'created_at' => $h->created_at,
            ]),
        ]);
    }

    public function addComment(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'content' => 'required|string|max:1000',
            'is_internal' => 'boolean',
        ]);

        $comment = $order->comments()->create([
            'user_id' => $request->user()->id,
            'content' => $validated['content'],
            'is_internal' => $validated['is_internal'] ?? true,
        ]);

        return response()->json([
            'data' => [
                'id' => $comment->id,
                'content' => $comment->content,
                'is_internal' => $comment->is_internal,
                'user' => $request->user()->name,
                'created_at' => $comment->created_at,
            ],
        ], 201);
    }

    protected function updateCustomerStats(int $customerId): void
    {
        $customer = Customer::find($customerId);
        if (!$customer) return;

        $stats = Order::where('customer_id', $customerId)
            ->selectRaw('COUNT(*) as count, SUM(total) as total, MAX(created_at) as last_order')
            ->first();

        $customer->update([
            'orders_count' => $stats->count,
            'total_spent' => $stats->total ?? 0,
            'last_order_at' => $stats->last_order,
            'segment' => $this->calculateSegment($stats->total ?? 0, $stats->count),
        ]);
    }

    protected function calculateSegment(float $totalSpent, int $ordersCount): string
    {
        if ($totalSpent >= 50000 || $ordersCount >= 10) {
            return 'vip';
        }
        if ($totalSpent >= 10000 || $ordersCount >= 3) {
            return 'regular';
        }
        return 'new';
    }

    protected function formatOrder(Order $order): array
    {
        return [
            'id' => $order->id,
            'customer' => $order->customer ? [
                'id' => $order->customer->id,
                'name' => $order->customer->name,
            ] : null,
            'status' => $order->status,
            'total' => (float) $order->total,
            'items_count' => $order->items->sum('quantity'),
            'manager' => $order->manager?->name,
            'created_at' => $order->created_at,
            'updated_at' => $order->updated_at,
        ];
    }

    protected function formatOrderDetail(Order $order): array
    {
        return [
            'id' => $order->id,
            'customer' => $order->customer ? [
                'id' => $order->customer->id,
                'name' => $order->customer->name,
                'email' => $order->customer->email,
                'phone' => $order->customer->phone,
            ] : null,
            'status' => $order->status,
            'subtotal' => (float) $order->subtotal,
            'shipping_cost' => (float) $order->shipping_cost,
            'discount' => (float) $order->discount,
            'total' => (float) $order->total,
            'shipping_address' => $order->shipping_address,
            'shipping_method' => $order->shipping_method,
            'tracking_number' => $order->tracking_number,
            'payment_method' => $order->payment_method,
            'payment_status' => $order->payment_status,
            'notes' => $order->notes,
            'items' => $order->items->map(fn($i) => [
                'id' => $i->id,
                'product' => [
                    'name' => $i->product_name,
                    'sku' => $i->product_sku,
                ],
                'quantity' => $i->quantity,
                'price' => (float) $i->price,
                'total' => (float) $i->total,
            ]),
            'comments' => $order->comments->map(fn($c) => [
                'id' => $c->id,
                'content' => $c->content,
                'is_internal' => $c->is_internal,
                'user' => $c->user?->name,
                'created_at' => $c->created_at,
            ]),
            'manager' => $order->manager ? [
                'name' => $order->manager->name,
            ] : null,
            'created_at' => $order->created_at,
            'updated_at' => $order->updated_at,
        ];
    }
}
