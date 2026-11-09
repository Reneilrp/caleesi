<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            $familyUserIds = DB::table('users')
                ->whereIn('role', ['parent', 'godparent'])
                ->pluck('id')
                ->all();

            if ($familyUserIds === []) {
                return;
            }

            $familyCircle = DB::table('conversations')
                ->where('type', 'group')
                ->where('name', 'Family Circle')
                ->first();

            $familyCircleId = $familyCircle?->id ?? DB::table('conversations')->insertGetId([
                'type' => 'group',
                'name' => 'Family Circle',
                'created_by' => DB::table('users')->whereIn('role', ['parent', 'godparent'])->value('id'),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            foreach ($familyUserIds as $userId) {
                DB::table('conversation_members')->insertOrIgnore([
                    'conversation_id' => $familyCircleId,
                    'user_id' => $userId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $parentIds = DB::table('users')->where('role', 'parent')->pluck('id');
            $godparentIds = DB::table('users')->where('role', 'godparent')->pluck('id');

            foreach ($godparentIds as $godparentId) {
                foreach ($parentIds as $parentId) {
                    $conversationId = DB::table('conversations')
                        ->where('type', 'direct')
                        ->whereExists(function ($query) use ($godparentId) {
                            $query->selectRaw('1')
                                ->from('conversation_members')
                                ->whereColumn('conversation_members.conversation_id', 'conversations.id')
                                ->where('user_id', $godparentId);
                        })
                        ->whereExists(function ($query) use ($parentId) {
                            $query->selectRaw('1')
                                ->from('conversation_members')
                                ->whereColumn('conversation_members.conversation_id', 'conversations.id')
                                ->where('user_id', $parentId);
                        })
                        ->value('id');

                    if (!$conversationId) {
                        $conversationId = DB::table('conversations')->insertGetId([
                            'type' => 'direct',
                            'name' => null,
                            'created_by' => $parentId,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]);
                    }

                    DB::table('conversation_members')->insertOrIgnore([
                        'conversation_id' => $conversationId,
                        'user_id' => $parentId,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                    DB::table('conversation_members')->insertOrIgnore([
                        'conversation_id' => $conversationId,
                        'user_id' => $godparentId,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        });
    }

    public function down(): void
    {
        $familyCircleId = DB::table('conversations')
            ->where('type', 'group')
            ->where('name', 'Family Circle')
            ->value('id');

        if ($familyCircleId) {
            DB::table('conversation_members')->where('conversation_id', $familyCircleId)->delete();
            DB::table('conversations')->where('id', $familyCircleId)->delete();
        }
    }
};
