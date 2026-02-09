<?php

namespace Modules\Cms\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Cms\Models\Menu;
use Modules\Cms\Models\MenuItem;

class MenuController extends Controller
{
    public function index(): JsonResponse
    {
        $menus = Menu::withCount('items')->get();

        return response()->json([
            'data' => $menus->map(fn($m) => $this->formatMenu($m)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'location' => 'required|string|unique:menus',
        ]);

        $menu = Menu::create($validated);

        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->log('Створено меню');

        return response()->json([
            'data' => $this->formatMenu($menu),
        ], 201);
    }

    public function show(Menu $menu): JsonResponse
    {
        $menu->load(['items' => function ($q) {
            $q->whereNull('parent_id')
                ->with('children')
                ->orderBy('sort_order');
        }]);

        return response()->json([
            'data' => $this->formatMenu($menu),
        ]);
    }

    public function update(Request $request, Menu $menu): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'location' => 'sometimes|string|unique:menus,location,' . $menu->id,
        ]);

        $menu->update($validated);

        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->log('Оновлено меню');

        return response()->json([
            'data' => $this->formatMenu($menu),
        ]);
    }

    public function destroy(Request $request, Menu $menu): JsonResponse
    {
        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->withProperties(['name' => $menu->name])
            ->log('Видалено меню');

        $menu->delete();

        return response()->json(null, 204);
    }

    public function items(Menu $menu): JsonResponse
    {
        $items = $menu->items()
            ->whereNull('parent_id')
            ->with('children.children')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $this->formatMenuItems($items),
        ]);
    }

    public function storeItem(Request $request, Menu $menu): JsonResponse
    {
        $validated = $request->validate([
            'label' => 'required|string|max:255',
            'url' => 'nullable|string',
            'type' => 'in:page,category,external,custom',
            'page_id' => 'nullable|exists:pages,id',
            'target' => 'in:_self,_blank',
            'parent_id' => 'nullable|exists:menu_items,id',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $validated['menu_id'] = $menu->id;
        $validated['type'] = $validated['type'] ?? 'custom';
        $validated['target'] = $validated['target'] ?? '_self';
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        $item = MenuItem::create($validated);

        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->withProperties(['item_label' => $item->label])
            ->log('Додано пункт меню');

        return response()->json([
            'data' => $this->formatMenuItem($item),
        ], 201);
    }

    public function updateItem(Request $request, Menu $menu, MenuItem $item): JsonResponse
    {
        $validated = $request->validate([
            'label' => 'sometimes|string|max:255',
            'url' => 'nullable|string',
            'type' => 'in:page,category,external,custom',
            'page_id' => 'nullable|exists:pages,id',
            'target' => 'in:_self,_blank',
            'parent_id' => 'nullable|exists:menu_items,id',
            'sort_order' => 'nullable|integer|min:0',
        ]);

        $item->update($validated);

        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->withProperties(['item_label' => $item->label])
            ->log('Оновлено пункт меню');

        return response()->json([
            'data' => $this->formatMenuItem($item),
        ]);
    }

    public function destroyItem(Request $request, Menu $menu, MenuItem $item): JsonResponse
    {
        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->withProperties(['item_label' => $item->label])
            ->log('Видалено пункт меню');

        $item->delete();

        return response()->json(null, 204);
    }

    public function reorderItems(Request $request, Menu $menu): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:menu_items,id',
            'items.*.sort_order' => 'required|integer|min:0',
            'items.*.parent_id' => 'nullable|exists:menu_items,id',
        ]);

        foreach ($validated['items'] as $itemData) {
            MenuItem::where('id', $itemData['id'])
                ->where('menu_id', $menu->id)
                ->update([
                    'sort_order' => $itemData['sort_order'],
                    'parent_id' => $itemData['parent_id'] ?? null,
                ]);
        }

        activity()
            ->performedOn($menu)
            ->causedBy($request->user())
            ->log('Змінено порядок пунктів меню');

        return response()->json([
            'message' => 'Порядок пунктів меню оновлено',
        ]);
    }

    private function formatMenu(Menu $menu): array
    {
        $data = [
            'id' => $menu->id,
            'name' => $menu->name,
            'location' => $menu->location,
            'items_count' => $menu->items_count ?? $menu->items->count(),
            'created_at' => $menu->created_at,
            'updated_at' => $menu->updated_at,
        ];

        if ($menu->relationLoaded('items')) {
            $data['items'] = $this->formatMenuItems($menu->items);
        }

        return $data;
    }

    private function formatMenuItems($items): array
    {
        return $items->map(fn($item) => $this->formatMenuItem($item))->toArray();
    }

    private function formatMenuItem(MenuItem $item): array
    {
        $data = [
            'id' => $item->id,
            'label' => $item->label,
            'url' => $item->url,
            'type' => $item->type,
            'page_id' => $item->page_id,
            'target' => $item->target,
            'sort_order' => $item->sort_order,
            'parent_id' => $item->parent_id,
        ];

        if ($item->relationLoaded('children') && $item->children->isNotEmpty()) {
            $data['children'] = $item->children
                ->sortBy('sort_order')
                ->values()
                ->map(fn($child) => $this->formatMenuItem($child))
                ->toArray();
        } else {
            $data['children'] = [];
        }

        return $data;
    }
}
