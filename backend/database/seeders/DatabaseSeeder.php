<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        // Create Parent Admin
        User::firstOrCreate(
            ['email' => 'daenerys@dragonstone.com'],
            [
                'name' => 'Daenerys Targaryen',
                'password' => bcrypt('password'),
                'role' => 'parent',
                'avatar_url' => null,
            ]
        );

        // Create Godparents
        User::firstOrCreate(
            ['email' => 'james@casterly.com'],
            [
                'name' => 'James Lannister',
                'password' => bcrypt('password'),
                'role' => 'godparent',
                'avatar_url' => null,
            ]
        );

        User::firstOrCreate(
            ['email' => 'lyanna@winterfell.com'],
            [
                'name' => 'Lyanna Stark',
                'password' => bcrypt('password'),
                'role' => 'godparent',
                'avatar_url' => null,
            ]
        );

        $this->call(ConversationSeeder::class);
    }
}
