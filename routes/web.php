<?php

use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\CommodityPriceController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PocketController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\TransactionController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
});

Route::middleware(['auth', 'verified', 'owner'])->group(function () {
    Route::get('/pocket', [PocketController::class, 'index'])->name('pocket.index');
    Route::post('/pocket', [PocketController::class, 'store'])->name('pocket.store');
    Route::post('/pocket/transfer', [PocketController::class, 'transfer'])->name('pocket.transfer');
    Route::delete('/pocket/{pocket}', [PocketController::class, 'destroy'])->name('pocket.destroy');

    Route::get('/transaction', [TransactionController::class, 'index'])->name('transaction.index');
    Route::post('/transaction', [TransactionController::class, 'store'])->name('transaction.store');

    Route::get('/price', [CommodityPriceController::class, 'index'])->name('price.index');
    Route::post('/price', [CommodityPriceController::class, 'store'])->name('price.store');
    Route::put('/price/{price}', [CommodityPriceController::class, 'update'])->name('price.update');
    Route::delete('/price/{price}', [CommodityPriceController::class, 'destroy'])->name('price.destroy');
});

Route::middleware(['auth', 'verified', 'admin'])->group(function () {
    Route::get('/admin',                          [UserManagementController::class, 'index']          )->name('admin.index');
    Route::post('/admin',                         [UserManagementController::class, 'store']          )->name('admin.store');
    Route::put('/admin/{user}',                   [UserManagementController::class, 'update']         )->name('admin.update');
    Route::put('/admin/{user}/password',          [UserManagementController::class, 'updatePassword'] )->name('admin.password');
    Route::delete('/admin/{user}',                [UserManagementController::class, 'destroy']        )->name('admin.destroy');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
