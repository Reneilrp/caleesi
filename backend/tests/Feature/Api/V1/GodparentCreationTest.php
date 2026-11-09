<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GodparentCreationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test guests cannot access the godparent creation endpoint.
     */
    public function test_unauthenticated_user_cannot_create_godparent(): void
    {
        $response = $this->postJson('/api/godparents', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => 'SecurePassword123',
        ]);

        $response->assertStatus(401);
    }

    /**
     * Test a godparent role user cannot create another godparent.
     */
    public function test_godparent_user_cannot_create_godparent(): void
    {
        $godparentUser = User::factory()->create([
            'role' => 'godparent',
        ]);

        Sanctum::actingAs($godparentUser);

        $response = $this->postJson('/api/godparents', [
            'name' => 'Jane Smith',
            'email' => 'jane@example.com',
            'password' => 'SecurePassword123',
        ]);

        $response->assertStatus(403);
    }

    /**
     * Test a parent role user can successfully create a godparent.
     */
    public function test_parent_user_can_create_godparent(): void
    {
        $parentUser = User::factory()->create([
            'role' => 'parent',
        ]);

        Sanctum::actingAs($parentUser);

        $response = $this->postJson('/api/godparents', [
            'name' => 'Jane Smith',
            'email' => 'jane@example.com',
            'password' => 'SecurePassword123',
        ]);

        $response->assertStatus(201);
        $response->assertJsonPath('user.role', 'godparent');

        $this->assertDatabaseHas('users', [
            'email' => 'jane@example.com',
            'role' => 'godparent',
        ]);
    }

    /**
     * Test validation rules for godparent registration.
     */
    public function test_godparent_creation_requires_validation(): void
    {
        $parentUser = User::factory()->create([
            'role' => 'parent',
        ]);

        Sanctum::actingAs($parentUser);

        // Blank parameters
        $response = $this->postJson('/api/godparents', []);
        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['name', 'email', 'password']);
    }
}
