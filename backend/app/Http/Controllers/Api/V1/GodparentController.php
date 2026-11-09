<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class GodparentController extends Controller
{
    public function index(Request $request)
    {
        abort_unless($request->user()->isParent(), 403);

        return response()->json(
            User::query()
                ->where('role', 'godparent')
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'role'])
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->relationship_role ?? 'Godparent',
                    'avatar' => collect(explode(' ', $user->name))->map(fn (string $part) => strtoupper($part[0] ?? ''))->join(''),
                    'contributions' => '₱0',
                ])
        );
    }

    /**
     * Store a new godparent account.
     */
    public function store(Request $request)
    {
        // 1. Enforce Parent RBAC
        if (!$request->user() || !$request->user()->isParent()) {
            return response()->json([
                'message' => 'Unauthorized. Only parents can register godparents.'
            ], 403);
        }

        // 2. Validate request parameters
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', Password::defaults()],
            'role' => ['nullable', 'in:Godfather,Godmother'],
        ]);

        // 3. Create the godparent account
        $godparent = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'godparent', // Force role to godparent
            'relationship_role' => $validated['role'] ?? 'Godfather',
        ]);

        // 4. Return success response
        return response()->json([
            'message' => 'Godparent account created successfully.',
            'user' => [
                'id' => $godparent->id,
                'name' => $godparent->name,
                'email' => $godparent->email,
                'role' => $godparent->role,
                'created_at' => $godparent->created_at,
            ]
        ], 201);
    }
}
