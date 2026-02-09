<?php

namespace Modules\Cms\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Str;
use Modules\Cms\Models\Page;
use Modules\Cms\Models\PageRevision;

class PageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Page::with('parent', 'creator');

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }

        $sortField = $request->get('sort', 'created_at');
        $sortDirection = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $pages = $query->paginate(15);

        return response()->json([
            'data' => $pages->map(fn($p) => $this->formatPage($p)),
            'meta' => [
                'current_page' => $pages->currentPage(),
                'last_page' => $pages->lastPage(),
                'per_page' => $pages->perPage(),
                'total' => $pages->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|unique:pages',
            'content' => 'nullable|array',
            'excerpt' => 'nullable|string',
            'status' => 'in:draft,published,archived',
            'template' => 'nullable|string',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'og_image' => 'nullable|string',
            'canonical_url' => 'nullable|url',
            'parent_id' => 'nullable|exists:pages,id',
            'scheduled_at' => 'nullable|date',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['title']);
        $validated['status'] = $validated['status'] ?? 'draft';
        $validated['created_by'] = $request->user()?->id;
        $validated['updated_by'] = $request->user()?->id;

        $page = Page::create($validated);

        $page->revisions()->create([
            'title' => $page->title,
            'content' => $page->content ?? [],
            'user_id' => $request->user()?->id,
            'revision_number' => 1,
        ]);

        activity()
            ->performedOn($page)
            ->causedBy($request->user())
            ->log('Створено сторінку');

        return response()->json([
            'data' => $this->formatPage($page),
        ], 201);
    }

    public function show(Page $page): JsonResponse
    {
        $page->load('revisions', 'children', 'parent', 'creator', 'updater');

        return response()->json([
            'data' => $this->formatPage($page),
        ]);
    }

    public function update(Request $request, Page $page): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'slug' => 'sometimes|string|unique:pages,slug,' . $page->id,
            'content' => 'nullable|array',
            'excerpt' => 'nullable|string',
            'status' => 'in:draft,published,archived',
            'template' => 'nullable|string',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'og_image' => 'nullable|string',
            'canonical_url' => 'nullable|url',
            'parent_id' => 'nullable|exists:pages,id',
            'scheduled_at' => 'nullable|date',
        ]);

        $validated['updated_by'] = $request->user()?->id;

        $page->update($validated);

        $lastRevision = $page->revisions()->max('revision_number') ?? 0;

        $page->revisions()->create([
            'title' => $page->title,
            'content' => $page->content ?? [],
            'user_id' => $request->user()?->id,
            'revision_number' => $lastRevision + 1,
        ]);

        activity()
            ->performedOn($page)
            ->causedBy($request->user())
            ->log('Оновлено сторінку');

        return response()->json([
            'data' => $this->formatPage($page),
        ]);
    }

    public function destroy(Request $request, Page $page): JsonResponse
    {
        activity()
            ->performedOn($page)
            ->causedBy($request->user())
            ->withProperties(['title' => $page->title])
            ->log('Видалено сторінку');

        $page->delete();

        return response()->json(null, 204);
    }

    public function restore(Request $request, int $id): JsonResponse
    {
        $page = Page::withTrashed()->findOrFail($id);
        $page->restore();

        activity()
            ->performedOn($page)
            ->causedBy($request->user())
            ->log('Відновлено сторінку');

        return response()->json([
            'data' => $this->formatPage($page),
        ]);
    }

    public function revisions(Page $page): JsonResponse
    {
        $revisions = $page->revisions()
            ->with('user')
            ->orderBy('revision_number', 'desc')
            ->get();

        return response()->json([
            'data' => $revisions->map(fn($r) => [
                'id' => $r->id,
                'title' => $r->title,
                'content' => $r->content,
                'revision_number' => $r->revision_number,
                'user' => $r->user?->name,
                'created_at' => $r->created_at,
            ]),
        ]);
    }

    public function reorder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pages' => 'required|array',
            'pages.*.id' => 'required|exists:pages,id',
            'pages.*.sort_order' => 'required|integer|min:0',
        ]);

        foreach ($validated['pages'] as $item) {
            Page::where('id', $item['id'])->update(['sort_order' => $item['sort_order']]);
        }

        activity()
            ->causedBy($request->user())
            ->log('Змінено порядок сторінок');

        return response()->json([
            'message' => 'Порядок сторінок оновлено',
        ]);
    }

    private function formatPage(Page $page): array
    {
        return [
            'id' => $page->id,
            'title' => $page->title,
            'slug' => $page->slug,
            'content' => $page->content,
            'excerpt' => $page->excerpt,
            'status' => $page->status,
            'template' => $page->template,
            'meta_title' => $page->meta_title,
            'meta_description' => $page->meta_description,
            'og_image' => $page->og_image,
            'canonical_url' => $page->canonical_url,
            'parent_id' => $page->parent_id,
            'parent' => $page->relationLoaded('parent') && $page->parent
                ? ['id' => $page->parent->id, 'title' => $page->parent->title, 'slug' => $page->parent->slug]
                : null,
            'children' => $page->relationLoaded('children')
                ? $page->children->map(fn($c) => ['id' => $c->id, 'title' => $c->title, 'slug' => $c->slug])
                : [],
            'revisions' => $page->relationLoaded('revisions')
                ? $page->revisions->map(fn($r) => [
                    'id' => $r->id,
                    'revision_number' => $r->revision_number,
                    'user' => $r->user?->name,
                    'created_at' => $r->created_at,
                ])
                : [],
            'sort_order' => $page->sort_order,
            'scheduled_at' => $page->scheduled_at,
            'created_by' => $page->relationLoaded('creator') ? $page->creator?->name : null,
            'updated_by' => $page->relationLoaded('updater') ? $page->updater?->name : null,
            'created_at' => $page->created_at,
            'updated_at' => $page->updated_at,
        ];
    }
}
