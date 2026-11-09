<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class RegistryAndFundsTest extends TestCase
{
    use RefreshDatabase;

    public function test_parent_can_create_a_gift_and_godparent_can_claim_it(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        $godparent = User::factory()->create(['role' => 'godparent']);

        Sanctum::actingAs($parent);
        $gift = $this->postJson('/api/gifts', [
            'name' => 'Convertible car seat',
            'price' => 180,
            'link' => 'https://example.test/car-seat',
            'event' => 'Second birthday',
        ])->assertCreated()
            ->assertJsonPath('name', 'Convertible car seat')
            ->json();

        Sanctum::actingAs($godparent);
        $this->postJson('/api/gifts/' . $gift['id'] . '/claim')
            ->assertOk()
            ->assertJsonPath('status', 'Claimed')
            ->assertJsonPath('claimedBy', $godparent->name);

        $this->postJson('/api/gifts/' . $gift['id'] . '/claim')->assertConflict();
    }

    public function test_godparent_cannot_create_registry_items_or_expenses(): void
    {
        $godparent = User::factory()->create(['role' => 'godparent']);
        Sanctum::actingAs($godparent);

        $this->postJson('/api/gifts', [
            'name' => 'Not allowed',
            'price' => 20,
            'event' => 'Birthday',
        ])->assertForbidden();

        $this->postJson('/api/funds/expenses', [
            'fund' => 'College Fund',
            'amount' => 20,
            'description' => 'Not allowed',
            'date' => '2026-07-20',
        ])->assertForbidden();
    }

    public function test_parent_can_record_an_expense_and_funds_returns_it(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        Sanctum::actingAs($parent);

        $this->postJson('/api/funds/expenses', [
            'fund' => 'Clothing & Daily Care',
            'amount' => 350,
            'description' => 'Winter carrier',
            'date' => '2026-07-20',
        ])->assertCreated()
            ->assertJsonPath('amount', -350)
            ->assertJsonPath('fund', 'Clothing & Daily Care');

        $this->getJson('/api/funds')
            ->assertOk()
            ->assertJsonPath('transactions.0.description', 'Winter carrier');
    }

    public function test_authenticated_user_can_update_account_and_manage_payment_methods(): void
    {
        $parent = User::factory()->create(['role' => 'parent']);
        Sanctum::actingAs($parent);

        $this->putJson('/api/account', ['name' => 'Updated Parent'])
            ->assertOk()
            ->assertJsonPath('name', 'Updated Parent');

        $payment = $this->postJson('/api/payment-methods', [
            'type' => 'GCash',
            'name' => 'Updated Parent',
            'identifier' => '09171234567',
        ])->assertCreated()->json();

        $this->getJson('/api/payment-methods')
            ->assertOk()
            ->assertJsonPath('0.identifier', '09171234567');

        $this->deleteJson('/api/payment-methods/' . $payment['id'])->assertOk();
        $this->getJson('/api/payment-methods')->assertJsonCount(0);
    }

    public function test_family_member_can_record_a_contribution(): void
    {
        $godparent = User::factory()->create(['role' => 'godparent']);
        Sanctum::actingAs($godparent);

        $this->postJson('/api/funds/contributions', [
            'fund' => 'College Fund',
            'amount' => 1000,
            'notes' => 'School support',
            'date' => '2026-07-20',
        ])->assertCreated()
            ->assertJsonPath('amount', 1000)
            ->assertJsonPath('description', 'School support');
    }
}
