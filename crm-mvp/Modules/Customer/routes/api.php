<?php

use Illuminate\Support\Facades\Route;
use Modules\Customer\Http\Controllers\CustomerController;

Route::middleware('auth:sanctum')->prefix('customers')->group(function () {
    Route::get('/', [CustomerController::class, 'index']);
    Route::post('/', [CustomerController::class, 'store']);
    Route::get('{customer}', [CustomerController::class, 'show']);
    Route::put('{customer}', [CustomerController::class, 'update']);
    Route::delete('{customer}', [CustomerController::class, 'destroy']);

    Route::get('{customer}/timeline', [CustomerController::class, 'timeline']);
    Route::get('{customer}/notes', [CustomerController::class, 'notes']);
    Route::post('{customer}/notes', [CustomerController::class, 'addNote']);
});
