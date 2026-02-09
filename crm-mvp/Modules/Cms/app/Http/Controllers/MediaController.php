<?php

namespace Modules\Cms\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Modules\Cms\Models\Media;

class MediaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Media::query();

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('filename', 'like', "%{$search}%")
                    ->orWhere('alt', 'like', "%{$search}%");
            });
        }

        if ($mimeType = $request->get('mime_type')) {
            $query->where('mime_type', 'like', "{$mimeType}%");
        }

        $sortField = $request->get('sort', 'created_at');
        $sortDirection = $request->get('direction', 'desc');
        $query->orderBy($sortField, $sortDirection);

        $media = $query->paginate(15);

        return response()->json([
            'data' => $media->map(fn($m) => $this->formatMedia($m)),
            'meta' => [
                'current_page' => $media->currentPage(),
                'last_page' => $media->lastPage(),
                'per_page' => $media->perPage(),
                'total' => $media->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|max:10240|mimes:jpg,jpeg,png,gif,webp,svg,pdf,doc,docx,mp4,webm',
            'alt' => 'nullable|string|max:255',
            'caption' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $directory = 'media/' . now()->format('Y/m');
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs($directory, $filename, 'public');

        $metadata = [];
        $mimeType = $file->getMimeType();

        if (str_starts_with($mimeType, 'image/') && $mimeType !== 'image/svg+xml') {
            $imageSize = @getimagesize($file->getRealPath());
            if ($imageSize) {
                $metadata['width'] = $imageSize[0];
                $metadata['height'] = $imageSize[1];
            }

            $thumbnailDir = $directory . '/thumbnails';
            $metadata['thumbnail'] = $thumbnailDir . '/' . $filename;
        }

        $media = Media::create([
            'filename' => $filename,
            'original_filename' => $file->getClientOriginalName(),
            'path' => $path,
            'disk' => 'public',
            'mime_type' => $mimeType,
            'size' => $file->getSize(),
            'alt' => $request->get('alt'),
            'caption' => $request->get('caption'),
            'description' => $request->get('description'),
            'metadata' => $metadata,
            'uploaded_by' => $request->user()?->id,
        ]);

        activity()
            ->performedOn($media)
            ->causedBy($request->user())
            ->withProperties(['filename' => $media->original_filename])
            ->log('Завантажено медіафайл');

        return response()->json([
            'data' => $this->formatMedia($media),
        ], 201);
    }

    public function show(Media $media): JsonResponse
    {
        return response()->json([
            'data' => $this->formatMedia($media),
        ]);
    }

    public function update(Request $request, Media $media): JsonResponse
    {
        $validated = $request->validate([
            'alt' => 'nullable|string|max:255',
            'caption' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $media->update($validated);

        activity()
            ->performedOn($media)
            ->causedBy($request->user())
            ->log('Оновлено метадані медіафайлу');

        return response()->json([
            'data' => $this->formatMedia($media),
        ]);
    }

    public function destroy(Request $request, Media $media): JsonResponse
    {
        $deleteFile = $request->boolean('delete_file', false);

        if ($deleteFile) {
            Storage::disk($media->disk)->delete($media->path);

            if (! empty($media->metadata['thumbnail'])) {
                Storage::disk($media->disk)->delete($media->metadata['thumbnail']);
            }
        }

        activity()
            ->performedOn($media)
            ->causedBy($request->user())
            ->withProperties(['filename' => $media->original_filename])
            ->log('Видалено медіафайл');

        $media->delete();

        return response()->json(null, 204);
    }

    private function formatMedia(Media $media): array
    {
        return [
            'id' => $media->id,
            'filename' => $media->filename,
            'original_filename' => $media->original_filename,
            'path' => $media->path,
            'url' => $media->url,
            'thumbnail_url' => $media->thumbnail_url,
            'mime_type' => $media->mime_type,
            'size' => $media->size,
            'alt' => $media->alt,
            'caption' => $media->caption,
            'description' => $media->description,
            'metadata' => $media->metadata,
            'uploaded_by' => $media->uploaded_by,
            'created_at' => $media->created_at,
            'updated_at' => $media->updated_at,
        ];
    }
}
