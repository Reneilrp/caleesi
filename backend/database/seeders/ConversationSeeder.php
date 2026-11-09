<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\User;
use Illuminate\Database\Seeder;

class ConversationSeeder extends Seeder
{
    public function run(): void
    {
        $familyUsers = User::query()->whereIn('role', ['parent', 'godparent'])->get();
        $parent = $familyUsers->firstWhere('role', 'parent');

        if (!$parent) {
            return;
        }

        $familyCircle = Conversation::firstOrCreate(
            ['type' => 'group', 'name' => 'Family Circle'],
            ['created_by' => $parent->id],
        );
        $familyCircle->members()->syncWithoutDetaching($familyUsers->modelKeys());

        foreach ($familyUsers->where('role', 'godparent') as $godparent) {
            $conversation = Conversation::query()
                ->where('type', 'direct')
                ->whereHas('members', fn ($query) => $query->whereKey($parent->id))
                ->whereHas('members', fn ($query) => $query->whereKey($godparent->id))
                ->first();

            if (!$conversation) {
                $conversation = Conversation::create([
                    'type' => 'direct',
                    'created_by' => $parent->id,
                ]);
            }

            $conversation->members()->syncWithoutDetaching([$parent->id, $godparent->id]);
        }
    }
}
