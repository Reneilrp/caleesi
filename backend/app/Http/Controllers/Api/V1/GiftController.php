<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Gift;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GiftController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Gift::with(['event', 'gifter:id,name'])->latest()->get()->map(
            fn (Gift $gift) => $this->present($gift)
        ));
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user()->isParent(), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'price' => ['required', 'numeric', 'min:0'],
            'link' => ['nullable', 'url', 'max:2048'],
            'event' => ['required', 'string', 'max:255'],
        ]);

        $event = Event::firstOrCreate(
            ['name' => $validated['event']],
            ['date' => now()->toDateString(), 'recurring' => 'once']
        );

        $gift = Gift::create([
            'event_id' => $event->id,
            'item_name' => $validated['name'],
            'registry_url' => $validated['link'] ?? null,
            'price' => $validated['price'],
            'status' => 'unassigned',
        ]);

        return response()->json($this->present($gift->load(['event', 'gifter:id,name'])), 201);
    }

    public function claim(Request $request, Gift $gift): JsonResponse
    {
        abort_unless($request->user()->isGodparent(), 403);

        if ($gift->status !== 'unassigned') {
            return response()->json(['message' => 'This gift has already been claimed.'], 409);
        }

        $gift->update(['gifter_id' => $request->user()->id, 'status' => 'assigned']);

        return response()->json($this->present($gift->load(['event', 'gifter:id,name'])));
    }

    private function present(Gift $gift): array
    {
        return [
            'id' => $gift->id,
            'name' => $gift->item_name,
            'price' => (float) $gift->price,
            'link' => $gift->registry_url,
            'event' => $gift->event?->name ?? 'Unscheduled',
            'status' => $gift->status === 'unassigned' ? 'Unassigned' : 'Claimed',
            'claimedBy' => $gift->gifter?->name,
        ];
    }
}
