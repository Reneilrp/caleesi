<?php

namespace Tests\Feature\Api\V1;

use App\Models\Media;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class FamilyDataAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_media_requires_authentication(): void
    {
        $this->getJson('/api/media')->assertUnauthorized();
        $this->getJson('/api/growth-measurements')->assertUnauthorized();
        $this->getJson('/api/messages/1')->assertUnauthorized();
    }

    public function test_authenticated_parent_can_upload_and_read_media(): void
    {
        Storage::fake('local');
        $parent = User::factory()->create(['role' => 'parent']);
        Sanctum::actingAs($parent);

        $response = $this->postJson('/api/media', [
            'file' => UploadedFile::fake()->image('first-smile.jpg'),
            'caption' => 'First smile',
            'taken_at' => '2026-03-20',
        ]);

        $response->assertCreated()->assertJsonPath('caption', 'First smile');
        $media = Media::firstOrFail();
        Storage::disk('local')->assertExists($media->file_path);
        $this->getJson('/api/media')->assertOk()->assertJsonCount(1);
        $this->get('/api/media/' . $media->id . '/content')->assertOk();
    }

    public function test_media_upload_validates_file_type_and_size(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        Sanctum::actingAs($parent);

        $this->postJson('/api/media', [
            'file' => UploadedFile::fake()->create('notes.txt', 10, 'text/plain'),
        ])->assertUnprocessable()->assertJsonValidationErrors('file');
    }

    public function test_godparent_cannot_upload_media_or_create_growth_measurement(): void
    {
        Storage::fake('local');
        $godparent = User::factory()->create(['role' => 'godparent']);
        Sanctum::actingAs($godparent);

        $this->postJson('/api/media', [
            'file' => UploadedFile::fake()->image('not-allowed.jpg'),
        ])->assertForbidden();

        $this->postJson('/api/growth-measurements', [
            'measured_at' => '2026-03-20',
            'height_cm' => 80,
        ])->assertForbidden();
    }

    public function test_growth_measurement_requires_a_height_or_weight(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        Sanctum::actingAs($parent);

        $this->postJson('/api/growth-measurements', [
            'measured_at' => '2026-03-20',
        ])->assertUnprocessable()->assertJsonPath('message', 'Height or weight is required.');
    }

    public function test_users_cannot_send_messages_to_themselves(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        Sanctum::actingAs($parent);

        $this->postJson('/api/messages', [
            'recipient_id' => $parent->id,
            'body' => 'This should not be allowed.',
        ])->assertUnprocessable()->assertJsonValidationErrors('recipient_id');
    }

    public function test_family_circle_and_private_conversations_are_member_protected(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        $godparent = User::factory()->create(['role' => 'godparent']);
        $outsider = User::factory()->create(['role' => 'godparent']);

        Sanctum::actingAs($parent);
        $conversations = $this->getJson('/api/conversations')
            ->assertOk()
            ->json();

        $familyCircle = collect($conversations)->firstWhere('type', 'group');
        $this->assertNotNull($familyCircle);
        $this->assertCount(1, $conversations);

        Sanctum::actingAs($godparent);
        $godparentConversations = $this->getJson('/api/conversations')
            ->assertOk()
            ->json();
        $privateConversation = collect($godparentConversations)->firstWhere('type', 'direct');
        $this->assertNotNull($privateConversation);
        $this->assertCount(2, $godparentConversations);

        Sanctum::actingAs($parent);
        $this->postJson('/api/conversations/' . $familyCircle['id'] . '/messages', [
            'body' => 'Welcome to the family circle.',
        ])->assertCreated();

        Sanctum::actingAs($outsider);
        $this->getJson('/api/conversations/' . $privateConversation['id'] . '/messages')
            ->assertForbidden();

        Sanctum::actingAs($godparent);
        $this->getJson('/api/conversations/' . $privateConversation['id'] . '/messages')
            ->assertOk()
            ->assertJsonCount(0);

        $this->postJson('/api/conversations/' . $privateConversation['id'] . '/messages', [
            'body' => 'A private note for the parent.',
        ])->assertCreated();

        Sanctum::actingAs($parent);
        $parentConversations = $this->getJson('/api/conversations')
            ->assertOk()
            ->json();
        $this->assertCount(2, $parentConversations);
        $this->assertSame('group', $parentConversations[0]['type']);
    }

    public function test_godparent_can_create_a_private_group_but_parent_cannot_access_it(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        $creator = User::factory()->create(['role' => 'godparent']);
        $member = User::factory()->create(['role' => 'godparent']);

        Sanctum::actingAs($creator);
        $response = $this->postJson('/api/conversations', [
            'name' => 'Surprise planning',
            'member_ids' => [$member->id],
            'pinned_note' => 'Keep the birthday plan a surprise.',
            'highlighted_user_id' => $member->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'Surprise planning')
            ->assertJsonPath('pinned_note', 'Keep the birthday plan a surprise.')
            ->assertJsonPath('highlighted_user_id', $member->id);
        $conversationId = $response->json('id');
        $this->assertDatabaseHas('conversation_members', [
            'conversation_id' => $conversationId,
            'user_id' => $creator->id,
        ]);
        $this->assertDatabaseHas('conversation_members', [
            'conversation_id' => $conversationId,
            'user_id' => $member->id,
        ]);

        Sanctum::actingAs($member);
        $this->getJson('/api/conversations/' . $conversationId . '/messages')->assertOk();

        Sanctum::actingAs($parent);
        $this->getJson('/api/conversations')->assertOk()->assertJsonMissing(['name' => 'Surprise planning']);
        $this->getJson('/api/conversations/' . $conversationId . '/messages')->assertForbidden();
    }

    public function test_only_godparents_can_create_private_groups_with_godparent_members(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        $godparent = User::factory()->create(['role' => 'godparent']);

        Sanctum::actingAs($parent);
        $this->postJson('/api/conversations', [
            'name' => 'Not allowed',
            'member_ids' => [$godparent->id],
        ])->assertForbidden();

        Sanctum::actingAs($godparent);
        $this->postJson('/api/conversations', [
            'name' => 'Invalid members',
            'member_ids' => [$parent->id],
        ])->assertUnprocessable()->assertJsonValidationErrors('member_ids.0');
    }
}
