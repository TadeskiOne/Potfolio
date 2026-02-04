<?php

namespace Modules\Customer\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Customer\Models\Customer;
use Spatie\Activitylog\Models\Activity;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Customer::query();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($segment = $request->get('segment')) {
            $query->where('segment', $segment);
        }

        $sortField = $request->get('sort', 'created_at');
        $sortDirection = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $customers = $query->paginate(15);

        return response()->json([
            'data' => $customers->map(fn($c) => $this->formatCustomer($c)),
            'meta' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:customers',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
        ]);

        $validated['status'] = 'active';
        $validated['segment'] = 'new';

        $customer = Customer::create($validated);

        return response()->json([
            'data' => $this->formatCustomer($customer),
        ], 201);
    }

    public function show(Customer $customer): JsonResponse
    {
        $customer->load(['notes.user', 'addresses']);

        return response()->json([
            'data' => array_merge($this->formatCustomer($customer), [
                'notes' => $customer->notes->map(fn($n) => [
                    'id' => $n->id,
                    'content' => $n->content,
                    'user' => $n->user?->name ?? 'Система',
                    'created_at' => $n->created_at,
                ]),
                'addresses' => $customer->addresses,
            ]),
        ]);
    }

    public function update(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:customers,email,' . $customer->id,
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'city' => 'nullable|string|max:100',
            'status' => 'sometimes|in:active,inactive',
            'segment' => 'sometimes|in:new,regular,vip',
        ]);

        $customer->update($validated);

        return response()->json([
            'data' => $this->formatCustomer($customer),
        ]);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        $customer->delete();

        return response()->json(null, 204);
    }

    public function timeline(Customer $customer): JsonResponse
    {
        $activities = Activity::where('subject_type', Customer::class)
            ->where('subject_id', $customer->id)
            ->latest()
            ->limit(20)
            ->get();

        $orders = $customer->orders()
            ->latest()
            ->limit(10)
            ->get();

        $notes = $customer->notes()
            ->with('user')
            ->latest()
            ->limit(10)
            ->get();

        $timeline = collect();

        foreach ($orders as $order) {
            $timeline->push([
                'id' => 'order-' . $order->id,
                'type' => 'order',
                'title' => "Замовлення #{$order->id}",
                'description' => "Створено замовлення на суму {$order->total} грн",
                'date' => $order->created_at,
            ]);
        }

        foreach ($notes as $note) {
            $timeline->push([
                'id' => 'note-' . $note->id,
                'type' => 'note',
                'title' => 'Нотатка',
                'description' => $note->content,
                'date' => $note->created_at,
            ]);
        }

        foreach ($activities as $activity) {
            $timeline->push([
                'id' => 'activity-' . $activity->id,
                'type' => 'status',
                'title' => $activity->description,
                'description' => '',
                'date' => $activity->created_at,
            ]);
        }

        return response()->json([
            'data' => $timeline->sortByDesc('date')->values()->take(20),
        ]);
    }

    public function notes(Customer $customer): JsonResponse
    {
        $notes = $customer->notes()
            ->with('user')
            ->latest()
            ->get();

        return response()->json([
            'data' => $notes->map(fn($n) => [
                'id' => $n->id,
                'content' => $n->content,
                'user' => $n->user?->name ?? 'Система',
                'created_at' => $n->created_at,
            ]),
        ]);
    }

    public function addNote(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'content' => 'required|string|max:1000',
        ]);

        $note = $customer->notes()->create([
            'user_id' => $request->user()->id,
            'content' => $validated['content'],
        ]);

        return response()->json([
            'data' => [
                'id' => $note->id,
                'content' => $note->content,
                'user' => $request->user()->name,
                'created_at' => $note->created_at,
            ],
        ], 201);
    }

    protected function formatCustomer(Customer $customer): array
    {
        return [
            'id' => $customer->id,
            'name' => $customer->name,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'address' => $customer->address,
            'city' => $customer->city,
            'status' => $customer->status,
            'segment' => $customer->segment,
            'orders_count' => $customer->orders_count,
            'total_spent' => (float) $customer->total_spent,
            'average_order_value' => $customer->average_order_value,
            'last_order_at' => $customer->last_order_at,
            'created_at' => $customer->created_at,
            'tags' => $customer->relationLoaded('tags') ? $customer->tags->pluck('name') : [],
        ];
    }
}
