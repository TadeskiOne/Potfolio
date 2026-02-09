<?php

namespace Modules\Cms\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Modules\Cms\Models\Setting;

class SettingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Setting::query();

        if ($group = $request->get('group')) {
            $query->where('group', $group);
        }

        $settings = $query->orderBy('group')->orderBy('key')->get();

        return response()->json([
            'data' => $settings->map(fn($s) => $this->formatSetting($s)),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'nullable|string',
        ]);

        foreach ($validated['settings'] as $item) {
            Setting::where('key', $item['key'])->update(['value' => $item['value']]);
        }

        activity()
            ->causedBy($request->user())
            ->withProperties(['keys' => collect($validated['settings'])->pluck('key')->toArray()])
            ->log('Оновлено налаштування сайту');

        $updatedKeys = collect($validated['settings'])->pluck('key')->toArray();
        $settings = Setting::whereIn('key', $updatedKeys)->get();

        return response()->json([
            'data' => $settings->map(fn($s) => $this->formatSetting($s)),
        ]);
    }

    public function show(string $key): JsonResponse
    {
        $setting = Setting::where('key', $key)->firstOrFail();

        return response()->json([
            'data' => $this->formatSetting($setting),
        ]);
    }

    private function formatSetting(Setting $setting): array
    {
        return [
            'id' => $setting->id,
            'group' => $setting->group,
            'key' => $setting->key,
            'value' => $setting->value,
            'typed_value' => $setting->typed_value,
            'type' => $setting->type,
            'created_at' => $setting->created_at,
            'updated_at' => $setting->updated_at,
        ];
    }
}
