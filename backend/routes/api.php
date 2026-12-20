<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ListingController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\SellerApplicationController;
use Illuminate\Support\Facades\Route;

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/{listing}', [ListingController::class, 'show']);
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/seller/applications', [SellerApplicationController::class, 'store']);
    Route::get('/seller/dashboard', [SellerApplicationController::class, 'dashboard'])->middleware('role:seller');
    Route::get('/messages', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store']);
    Route::post('/listings', [ListingController::class, 'store'])->middleware('role:seller');
    Route::patch('/listings/{listing}', [ListingController::class, 'update'])->middleware('role:seller');
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/admin/dashboard', [AdminController::class, 'dashboard'])->middleware('role:admin');
    Route::patch('/admin/listings/{listing}/approve', [AdminController::class, 'approveListing'])->middleware('role:admin');
    Route::patch('/admin/sellers/{seller}/approve', [AdminController::class, 'approveSeller'])->middleware('role:admin');
});
