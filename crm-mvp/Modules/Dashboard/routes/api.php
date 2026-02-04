<?php

use Illuminate\Support\Facades\Route;
use Modules\Dashboard\Http\Controllers\DashboardController;

Route::middleware('auth:sanctum')->prefix('dashboard')->group(function () {
    Route::get('stats', [DashboardController::class, 'stats']);
    Route::get('orders', [DashboardController::class, 'orders']);
    Route::get('revenue', [DashboardController::class, 'revenue']);
    Route::get('top-products', [DashboardController::class, 'topProducts']);
    Route::get('orders-by-status', [DashboardController::class, 'ordersByStatus']);
    Route::get('recent-activity', [DashboardController::class, 'recentActivity']);
});
