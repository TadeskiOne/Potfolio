<?php

use Illuminate\Support\Facades\Route;
use Modules\Cms\Http\Controllers\CmsPublicController;
use Modules\Cms\Http\Controllers\MediaController;
use Modules\Cms\Http\Controllers\MenuController;
use Modules\Cms\Http\Controllers\PageController;
use Modules\Cms\Http\Controllers\SettingController;
use Modules\Cms\Http\Controllers\ThemeController;

// Public CMS API
Route::prefix('cms')->group(function () {
    Route::get('pages', [CmsPublicController::class, 'pages']);
    Route::get('pages/{slug}', [CmsPublicController::class, 'page']);
    Route::get('menus/{location}', [CmsPublicController::class, 'menu']);
    Route::get('settings', [CmsPublicController::class, 'settings']);
    Route::get('theme/config', [CmsPublicController::class, 'themeConfig']);
    Route::get('media/{media}', [CmsPublicController::class, 'media']);
});

// Admin API (auth required)
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('pages')->group(function () {
        Route::get('/', [PageController::class, 'index']);
        Route::post('/', [PageController::class, 'store']);
        Route::post('reorder', [PageController::class, 'reorder']);
        Route::get('{page}', [PageController::class, 'show']);
        Route::put('{page}', [PageController::class, 'update']);
        Route::delete('{page}', [PageController::class, 'destroy']);
        Route::post('{page}/restore', [PageController::class, 'restore']);
        Route::get('{page}/revisions', [PageController::class, 'revisions']);
    });

    Route::prefix('menus')->group(function () {
        Route::get('/', [MenuController::class, 'index']);
        Route::post('/', [MenuController::class, 'store']);
        Route::get('{menu}', [MenuController::class, 'show']);
        Route::put('{menu}', [MenuController::class, 'update']);
        Route::delete('{menu}', [MenuController::class, 'destroy']);
        Route::get('{menu}/items', [MenuController::class, 'items']);
        Route::post('{menu}/items', [MenuController::class, 'storeItem']);
        Route::put('{menu}/items/{item}', [MenuController::class, 'updateItem']);
        Route::delete('{menu}/items/{item}', [MenuController::class, 'destroyItem']);
        Route::post('{menu}/items/reorder', [MenuController::class, 'reorderItems']);
    });

    Route::prefix('media')->group(function () {
        Route::get('/', [MediaController::class, 'index']);
        Route::post('/', [MediaController::class, 'store']);
        Route::get('{media}', [MediaController::class, 'show']);
        Route::put('{media}', [MediaController::class, 'update']);
        Route::delete('{media}', [MediaController::class, 'destroy']);
    });

    Route::prefix('themes')->group(function () {
        Route::get('/', [ThemeController::class, 'index']);
        Route::get('{theme}', [ThemeController::class, 'show']);
        Route::post('{theme}/activate', [ThemeController::class, 'activate']);
        Route::get('{theme}/config', [ThemeController::class, 'config']);
        Route::put('{theme}/config', [ThemeController::class, 'updateConfig']);
    });

    Route::prefix('settings')->group(function () {
        Route::get('/', [SettingController::class, 'index']);
        Route::put('/', [SettingController::class, 'update']);
        Route::get('{key}', [SettingController::class, 'show']);
    });
});
