<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $request, User $user): JsonResponse
    {
        abort_unless($user->id !== $request->user()->id, 404);

        $messages = Message::query()
            ->where(function ($query) use ($request, $user) {
                $query->where('sender_id', $request->user()->id)->where('recipient_id', $user->id);
            })
            ->orWhere(function ($query) use ($request, $user) {
                $query->where('sender_id', $user->id)->where('recipient_id', $request->user()->id);
            })
            ->with(['sender:id,name', 'recipient:id,name'])
            ->oldest()
            ->get();

        Message::where('sender_id', $user->id)
            ->where('recipient_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json($messages);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'recipient_id' => ['required', 'integer', 'exists:users,id', 'not_in:' . $request->user()->id],
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $message = Message::create([
            ...$validated,
            'sender_id' => $request->user()->id,
        ]);

        return response()->json($message->load(['sender:id,name', 'recipient:id,name']), 201);
    }
}
