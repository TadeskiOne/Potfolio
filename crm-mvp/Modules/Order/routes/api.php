<?php

use Illuminate\Support\Facades\Route;
use Modules\Order\Http\Controllers\OrderController;

Route::middleware('auth:sanctum')->prefix('orders')->group(function () {
    Route::get('statuses', [OrderController::class, 'statuses']);
    Route::patch('bulk/status', [OrderController::class, 'bulkUpdateStatus']);

    Route::get('/', [OrderController::class, 'index']);
    Route::post('/', [OrderController::class, 'store']);
    Route::get('{order}', [OrderController::class, 'show']);
    Route::put('{order}', [OrderController::class, 'update']);
    Route::delete('{order}', [OrderController::class, 'destroy']);

    Route::patch('{order}/status', [OrderController::class, 'updateStatus']);
    Route::get('{order}/history', [OrderController::class, 'history']);
    Route::post('{order}/comments', [OrderController::class, 'addComment']);
});
