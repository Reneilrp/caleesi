<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AccountController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate(['name' => ['required', 'string', 'max:255']]);
        $user = $request->user();
        $user->update(['name' => $validated['name']]);

        return response()->json($user->only(['id', 'name', 'email', 'role']));
    }

    public function password(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);
        $request->user()->update(['password' => Hash::make($validated['password'])]);

        return response()->json(['message' => 'Password updated successfully.']);
    }

    public function paymentMethods(Request $request): JsonResponse
    {
        return response()->json(
            PaymentMethod::where('owner_id', $request->user()->id)->latest()->get()
        );
    }

    public function storePaymentMethod(Request $request): JsonResponse
    {
        abort_unless($request->user()->isParent(), 403);
        $validated = $request->validate([
            'type' => ['required', 'in:GCash,Bank'],
            'name' => ['required', 'string', 'max:255'],
            'identifier' => ['required', 'string', 'max:255'],
            'detail' => ['nullable', 'string', 'max:255'],
        ]);
        $method = PaymentMethod::create([...$validated, 'owner_id' => $request->user()->id]);

        return response()->json($method, 201);
    }

    public function destroyPaymentMethod(Request $request, PaymentMethod $paymentMethod): JsonResponse
    {
        abort_unless($paymentMethod->owner_id === $request->user()->id, 403);
        $paymentMethod->delete();

        return response()->json(['message' => 'Payment method removed.']);
    }
}
