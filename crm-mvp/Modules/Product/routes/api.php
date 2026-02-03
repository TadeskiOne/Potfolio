<?php

use Illuminate\Support\Facades\Route;
use Modules\Product\Http\Controllers\ProductController;

Route::middleware('auth:sanctum')->prefix('products')->group(function () {
    Route::get('categories', [ProductController::class, 'categories']);

    Route::get('/', [ProductController::class, 'index']);
    Route::post('/', [ProductController::class, 'store']);
    Route::get('{product}', [ProductController::class, 'show']);
    Route::put('{product}', [ProductController::class, 'update']);
    Route::delete('{product}', [ProductController::class, 'destroy']);
    Route::patch('{product}/stock', [ProductController::class, 'updateStock']);
});
