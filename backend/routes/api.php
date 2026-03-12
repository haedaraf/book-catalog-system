<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\V1\PublisherController;
use App\Http\Controllers\V1\AuthorController;
use App\Http\Controllers\V1\BookController;

Route::get('/health', function () {
    return response()->json(['message' => 'OK']);
})->name('health');

Route::prefix('v1')->group(function () {
    // Public routes
    Route::prefix('auth')->group(function () {
        Route::post('login', [AuthController::class, 'login']);
        Route::post('register', [AuthController::class, 'register']);
    });

    // Protected routes
    Route::middleware('auth:api')->group(function () {
        Route::prefix('auth')->group(function () {
            Route::get('me', [AuthController::class, 'me']);
            Route::post('logout', [AuthController::class, 'logout']);
            Route::post('refresh', [AuthController::class, 'refresh']);
        });

        Route::apiResource('authors', AuthorController::class)->whereUuid('author');
        Route::apiResource('books', BookController::class)->whereUuid('book');
        Route::apiResource('publishers', PublisherController::class)->whereUuid('publisher');
    });
});