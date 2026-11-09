<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\V1\GodparentController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\GrowthMeasurementController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\ConversationController;
use App\Http\Controllers\Api\V1\GiftController;
use App\Http\Controllers\Api\V1\FundController;
use App\Http\Controllers\Api\V1\AccountController;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:api');
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/godparents', [GodparentController::class, 'store'])->middleware('auth:sanctum');
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/godparents', [GodparentController::class, 'index']);
    Route::put('/account', [AccountController::class, 'update']);
    Route::put('/account/password', [AccountController::class, 'password']);
    Route::get('/payment-methods', [AccountController::class, 'paymentMethods']);
    Route::post('/payment-methods', [AccountController::class, 'storePaymentMethod']);
    Route::delete('/payment-methods/{paymentMethod}', [AccountController::class, 'destroyPaymentMethod']);
    Route::get('/gifts', [GiftController::class, 'index']);
    Route::post('/gifts', [GiftController::class, 'store']);
    Route::post('/gifts/{gift}/claim', [GiftController::class, 'claim']);
    Route::get('/funds', [FundController::class, 'index']);
    Route::post('/funds/expenses', [FundController::class, 'storeExpense']);
    Route::post('/funds/contributions', [FundController::class, 'storeContribution']);
    Route::get('/growth-measurements', [GrowthMeasurementController::class, 'index']);
    Route::post('/growth-measurements', [GrowthMeasurementController::class, 'store']);
    Route::get('/media', [MediaController::class, 'index']);
    Route::post('/media', [MediaController::class, 'store']);
    Route::get('/media/{media}/download', [MediaController::class, 'download']);
    Route::get('/media/{media}/content', [MediaController::class, 'content']);
    Route::get('/messages/{user}', [MessageController::class, 'index']);
    Route::post('/messages', [MessageController::class, 'store']);
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{conversation}/messages', [ConversationController::class, 'messages']);
    Route::post('/conversations/{conversation}/messages', [ConversationController::class, 'storeMessage']);
});
