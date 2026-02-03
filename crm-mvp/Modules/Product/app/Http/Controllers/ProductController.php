<?php

namespace Modules\Product\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Product\Models\Product;
use Modules\Product\Models\ProductCategory;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Product::with('category');

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        if ($category = $request->get('category')) {
            $query->where('category_id', $category);
        }

        $sortField = $request->get('sort', 'created_at');
        $sortDirection = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $products = $query->paginate(15);

        return response()->json([
            'data' => $products->map(fn($p) => $this->formatProduct($p)),
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|unique:products',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'category_id' => 'nullable|exists:product_categories,id',
            'status' => 'in:active,inactive,out_of_stock',
        ]);

        $validated['status'] = $validated['status'] ?? 'active';

        $product = Product::create($validated);

        return response()->json([
            'data' => $this->formatProduct($product),
        ], 201);
    }

    public function show(Product $product): JsonResponse
    {
        $product->load('category');

        return response()->json([
            'data' => $this->formatProduct($product),
        ]);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'sku' => 'sometimes|string|unique:products,sku,' . $product->id,
            'description' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'category_id' => 'nullable|exists:product_categories,id',
            'status' => 'in:active,inactive,out_of_stock',
        ]);

        $product->update($validated);

        return response()->json([
            'data' => $this->formatProduct($product),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json(null, 204);
    }

    public function updateStock(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|integer',
            'operation' => 'required|in:add,subtract,set',
        ]);

        $newStock = match ($validated['operation']) {
            'add' => $product->stock + $validated['quantity'],
            'subtract' => max(0, $product->stock - $validated['quantity']),
            'set' => $validated['quantity'],
        };

        $product->update([
            'stock' => $newStock,
            'status' => $newStock === 0 ? 'out_of_stock' : $product->status,
        ]);

        return response()->json([
            'data' => $this->formatProduct($product),
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = ProductCategory::with('children')
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $this->formatCategories($categories),
        ]);
    }

    protected function formatCategories($categories): array
    {
        return $categories->map(fn($c) => [
            'id' => $c->id,
            'name' => $c->name,
            'slug' => $c->slug,
            'children' => $c->children->isNotEmpty() ? $this->formatCategories($c->children) : [],
        ])->toArray();
    }

    protected function formatProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'sku' => $product->sku,
            'description' => $product->description,
            'price' => (float) $product->price,
            'stock' => $product->stock,
            'status' => $product->status,
            'category' => $product->category?->name,
            'category_id' => $product->category_id,
            'sales' => $product->sales_count,
            'image' => $product->image,
            'created_at' => $product->created_at,
        ];
    }
}
