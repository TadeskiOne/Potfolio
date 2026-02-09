<?php

namespace Modules\Cms\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Cms\Models\Theme;
use Modules\Cms\Models\ThemeSetting;

class ThemeController extends Controller
{
    public function index(): JsonResponse
    {
        $themes = Theme::all();

        return response()->json([
            'data' => $themes->map(fn($t) => $this->formatTheme($t)),
        ]);
    }

    public function show(Theme $theme): JsonResponse
    {
        $theme->load('settings');

        return response()->json([
            'data' => $this->formatTheme($theme),
        ]);
    }

    public function activate(Request $request, Theme $theme): JsonResponse
    {
        Theme::where('is_active', true)->update(['is_active' => false]);

        $theme->update(['is_active' => true]);

        activity()
            ->performedOn($theme)
            ->causedBy($request->user())
            ->withProperties(['theme_name' => $theme->name])
            ->log('Активовано тему');

        return response()->json([
            'data' => $this->formatTheme($theme),
        ]);
    }

    public function config(Theme $theme): JsonResponse
    {
        $theme->load('settings');

        $currentValues = $theme->settings->pluck('value', 'key')->toArray();

        return response()->json([
            'data' => [
                'schema' => $theme->config_schema,
                'values' => $currentValues,
            ],
        ]);
    }

    public function updateConfig(Request $request, Theme $theme): JsonResponse
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable|string',
        ]);

        foreach ($validated['settings'] as $setting) {
            ThemeSetting::updateOrCreate(
                [
                    'theme_id' => $theme->id,
                    'key' => $setting['key'],
                ],
                [
                    'value' => $setting['value'],
                ]
            );
        }

        activity()
            ->performedOn($theme)
            ->causedBy($request->user())
            ->log('Оновлено налаштування теми');

        $theme->load('settings');

        return response()->json([
            'data' => $this->formatTheme($theme),
        ]);
    }

    private function formatTheme(Theme $theme): array
    {
        $data = [
            'id' => $theme->id,
            'name' => $theme->name,
            'slug' => $theme->slug,
            'type' => $theme->type,
            'version' => $theme->version,
            'author' => $theme->author,
            'description' => $theme->description,
            'screenshot' => $theme->screenshot,
            'config_schema' => $theme->config_schema,
            'is_active' => $theme->is_active,
            'created_at' => $theme->created_at,
            'updated_at' => $theme->updated_at,
        ];

        if ($theme->relationLoaded('settings')) {
            $data['settings'] = $theme->settings->map(fn($s) => [
                'id' => $s->id,
                'key' => $s->key,
                'value' => $s->value,
                'type' => $s->type,
            ]);
        }

        return $data;
    }
}
