<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ConversationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->ensureFamilyCircle($user);
        if ($user->role === 'godparent') {
            $this->ensureDirectParentConversation($user);
        }

        $query = Conversation::query()
            ->whereHas('members', fn ($query) => $query->whereKey($user->id))
            ->with(['members:id,name,role', 'highlightedUser:id,name,role', 'messages' => fn ($query) => $query->latest()->limit(1)]);

        if ($user->role === 'parent') {
            $query->where(function ($query) {
                $query->where(function ($query) {
                    $query->where('type', 'direct')
                        ->whereHas('messages');
                })
                    ->orWhere(function ($query) {
                        $query->where('type', 'group')->where('name', 'Family Circle');
                    });
            });
        }

        $conversations = $query
            ->orderByRaw("CASE WHEN type = 'group' THEN 0 ELSE 1 END")
            ->orderByDesc('updated_at')
            ->get();

        return response()->json($conversations);
    }

    public function store(Request $request): JsonResponse
    {
        abort_unless($request->user()->role === 'godparent', 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'pinned_note' => ['nullable', 'string', 'max:1000'],
            'member_ids' => ['array', 'min:1'],
            'member_ids.*' => [
                'integer',
                Rule::exists('users', 'id')->where(fn ($query) => $query->where('role', 'godparent')),
            ],
            'highlighted_user_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where(fn ($query) => $query->where('role', 'godparent')),
            ],
        ]);

        $memberIds = collect($validated['member_ids'] ?? [])
            ->push($request->user()->id)
            ->unique()
            ->values()
            ->all();
        if (isset($validated['highlighted_user_id'])
            && ! in_array((int) $validated['highlighted_user_id'], $memberIds, true)
        ) {
            return response()->json([
                'message' => 'The highlighted godparent must be a member of the group.',
                'errors' => ['highlighted_user_id' => ['Select a godparent included in the group.']],
            ], 422);
        }

        $conversation = DB::transaction(function () use ($request, $validated, $memberIds): Conversation {
            $conversation = Conversation::create([
                'type' => 'group',
                'name' => trim($validated['name']),
                'pinned_note' => isset($validated['pinned_note']) ? trim($validated['pinned_note']) : null,
                'highlighted_user_id' => $validated['highlighted_user_id'] ?? null,
                'created_by' => $request->user()->id,
            ]);
            $conversation->members()->sync($memberIds);

            return $conversation;
        });

        return response()->json($conversation->load(['members:id,name,role', 'highlightedUser:id,name,role', 'messages']), 201);
    }

    public function messages(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeMember($request, $conversation);

        $messages = $conversation->messages()
            ->with(['sender:id,name', 'recipient:id,name'])
            ->oldest()
            ->get();

        $conversation->messages()
            ->where('sender_id', '!=', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json($messages);
    }

    public function storeMessage(Request $request, Conversation $conversation): JsonResponse
    {
        $this->authorizeMember($request, $conversation);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $recipientId = $conversation->type === 'direct'
            ? $conversation->members()->where('users.id', '!=', $request->user()->id)->value('users.id')
            : null;

        $message = $conversation->messages()->create([
            'sender_id' => $request->user()->id,
            'recipient_id' => $recipientId,
            'body' => trim($validated['body']),
        ]);

        return response()->json($message->load(['sender:id,name', 'recipient:id,name']), 201);
    }

    private function authorizeMember(Request $request, Conversation $conversation): void
    {
        abort_unless($conversation->members()->whereKey($request->user()->id)->exists(), 403);

        if ($conversation->type === 'direct' && $request->user()->role === 'godparent') {
            $hasParent = $conversation->members()
                ->where('users.role', 'parent')
                ->exists();
            abort_unless($hasParent, 403);
        }
    }

    private function ensureFamilyCircle(User $user): void
    {
        $conversation = Conversation::query()
            ->where('type', 'group')
            ->where('name', 'Family Circle')
            ->first();

        if (!$conversation) {
            $conversation = DB::transaction(function () use ($user) {
                $created = Conversation::create([
                    'type' => 'group',
                    'name' => 'Family Circle',
                    'created_by' => $user->id,
                ]);
                $created->members()->sync(User::query()->pluck('id')->all());
                return $created;
            });
        } else {
            $conversation->members()->sync(
                User::query()->whereIn('role', ['parent', 'godparent'])->pluck('id')->all()
            );
        }
    }

    private function ensureDirectParentConversation(User $godparent): void
    {
        $parent = User::query()->where('role', 'parent')->first();
        if (!$parent) {
            return;
        }

        $conversation = Conversation::query()
            ->where('type', 'direct')
            ->whereHas('members', fn ($query) => $query->whereKey($godparent->id))
            ->whereHas('members', fn ($query) => $query->whereKey($parent->id))
            ->first();

        if (!$conversation) {
            $conversation = Conversation::create([
                'type' => 'direct',
                'name' => null,
                'created_by' => $parent->id,
            ]);
            $conversation->members()->sync([$parent->id, $godparent->id]);
        }
    }
}
