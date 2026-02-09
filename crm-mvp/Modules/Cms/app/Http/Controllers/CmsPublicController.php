<?php

namespace Modules\Cms\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Cms\Models\Media;
use Modules\Cms\Models\Menu;
use Modules\Cms\Models\Page;
use Modules\Cms\Models\Setting;
use Modules\Cms\Models\Theme;

class CmsPublicController extends Controller
{
    public function pages(Request $request): JsonResponse
    {
        $query = Page::published();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        $query->orderBy('sort_order')->orderBy('title');

        $pages = $query->paginate(15);

        return response()->json([
            'data' => $pages->map(fn($p) => $this->formatPublicPage($p)),
            'meta' => [
                'current_page' => $pages->currentPage(),
                'last_page' => $pages->lastPage(),
                'per_page' => $pages->perPage(),
                'total' => $pages->total(),
            ],
        ]);
    }

    public function page(string $slug): JsonResponse
    {
        $page = Page::published()
            ->where('slug', $slug)
            ->with('children', 'parent')
            ->firstOrFail();

        return response()->json([
            'data' => $this->formatPublicPage($page),
        ]);
    }

    public function menu(string $location): JsonResponse
    {
        $menu = Menu::where('location', $location)
            ->with(['items' => function ($q) {
                $q->whereNull('parent_id')
                    ->with('children.children', 'page')
                    ->orderBy('sort_order');
            }])
            ->firstOrFail();

        return response()->json([
            'data' => [
                'id' => $menu->id,
                'name' => $menu->name,
                'location' => $menu->location,
                'items' => $this->formatPublicMenuItems($menu->items),
            ],
        ]);
    }

    public function settings(): JsonResponse
    {
        $settings = Setting::all();

        return response()->json([
            'data' => $settings->mapWithKeys(fn($s) => [
                $s->key => $s->typed_value,
            ]),
        ]);
    }

    public function themeConfig(): JsonResponse
    {
        $theme = Theme::active()->with('settings')->first();

        if (! $theme) {
            return response()->json([
                'data' => null,
                'message' => 'Активну тему не знайдено',
            ], 404);
        }

        return response()->json([
            'data' => [
                'name' => $theme->name,
                'slug' => $theme->slug,
                'type' => $theme->type,
                'version' => $theme->version,
                'config' => $theme->settings->pluck('value', 'key'),
            ],
        ]);
    }

    public function media(Media $media): JsonResponse
    {
        return response()->json([
            'data' => [
                'id' => $media->id,
                'filename' => $media->filename,
                'url' => $media->url,
                'thumbnail_url' => $media->thumbnail_url,
                'mime_type' => $media->mime_type,
                'alt' => $media->alt,
                'caption' => $media->caption,
                'description' => $media->description,
                'metadata' => $media->metadata,
            ],
        ]);
    }

    private function formatPublicPage(Page $page): array
    {
        $data = [
            'id' => $page->id,
            'title' => $page->title,
            'slug' => $page->slug,
            'content' => $page->content,
            'excerpt' => $page->excerpt,
            'template' => $page->template,
            'meta_title' => $page->meta_title,
            'meta_description' => $page->meta_description,
            'og_image' => $page->og_image,
            'canonical_url' => $page->canonical_url,
            'parent_id' => $page->parent_id,
            'created_at' => $page->created_at,
        ];

        if ($page->relationLoaded('parent') && $page->parent) {
            $data['parent'] = [
                'id' => $page->parent->id,
                'title' => $page->parent->title,
                'slug' => $page->parent->slug,
            ];
        }

        if ($page->relationLoaded('children')) {
            $data['children'] = $page->children->map(fn($c) => [
                'id' => $c->id,
                'title' => $c->title,
                'slug' => $c->slug,
            ]);
        }

        return $data;
    }

    private function formatPublicMenuItems($items): array
    {
        return $items->map(function ($item) {
            $data = [
                'id' => $item->id,
                'label' => $item->label,
                'url' => $item->url,
                'type' => $item->type,
                'target' => $item->target,
                'page' => $item->relationLoaded('page') && $item->page
                    ? ['id' => $item->page->id, 'title' => $item->page->title, 'slug' => $item->page->slug]
                    : null,
                'children' => [],
            ];

            if ($item->relationLoaded('children') && $item->children->isNotEmpty()) {
                $data['children'] = $this->formatPublicMenuItems(
                    $item->children->sortBy('sort_order')->values()
                );
            }

            return $data;
        })->toArray();
    }
}
