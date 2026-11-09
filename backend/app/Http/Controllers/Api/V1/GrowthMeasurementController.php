<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\GrowthMeasurement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GrowthMeasurementController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            GrowthMeasurement::with('recorder:id,name')->latest('measured_at')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user()->isParent(), 403);

        $validated = $request->validate([
            'measured_at' => ['required', 'date'],
            'height_cm' => ['nullable', 'numeric', 'min:0', 'max:300'],
            'weight_kg' => ['nullable', 'numeric', 'min:0', 'max:300'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if (!isset($validated['height_cm'], $validated['weight_kg'])) {
            return response()->json(['message' => 'Height or weight is required.'], 422);
        }

        $measurement = GrowthMeasurement::create([
            ...$validated,
            'recorded_by' => $request->user()->id,
        ]);

        return response()->json($measurement->load('recorder:id,name'), 201);
    }
}
