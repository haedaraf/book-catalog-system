<?php

namespace Tests\Feature\V1;

use App\Models\Author;
use App\Models\Book;
use App\Models\Publisher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublisherApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
    }

    private function auth(): static
    {
        return $this->actingAs($this->user, 'api');
    }

    // -------------------------------------------------------------------------
    // Index
    // -------------------------------------------------------------------------

    public function test_unauthenticated_user_cannot_list_publishers(): void
    {
        $this->getJson('/api/v1/publishers')->assertStatus(401);
    }

    public function test_can_list_publishers_with_pagination(): void
    {
        Publisher::factory()->count(3)->create();

        $response = $this->auth()->getJson('/api/v1/publishers');

        $response->assertStatus(200)
                 ->assertJsonPath('success', true)
                 ->assertJsonPath('meta.total', 3)
                 ->assertJsonStructure([
                     'data' => [['id', 'name', 'address', 'website', 'books_count']],
                     'meta' => ['current_page', 'per_page', 'total', 'last_page'],
                 ]);
    }

    public function test_can_filter_publishers_by_partial_name(): void
    {
        Publisher::factory()->create(['name' => 'Penguin Books']);
        Publisher::factory()->create(['name' => 'HarperCollins']);

        $response = $this->auth()->getJson('/api/v1/publishers?name=Penguin');

        $response->assertStatus(200)
                 ->assertJsonPath('meta.total', 1)
                 ->assertJsonPath('data.0.name', 'Penguin Books');
    }

    public function test_can_sort_publishers_by_name(): void
    {
        Publisher::factory()->create(['name' => 'Zebra Press']);
        Publisher::factory()->create(['name' => 'Alpha Books']);

        $response = $this->auth()->getJson('/api/v1/publishers?sort_by=name&sort_dir=asc');

        $response->assertStatus(200)
                 ->assertJsonPath('data.0.name', 'Alpha Books');
    }

    // -------------------------------------------------------------------------
    // Store
    // -------------------------------------------------------------------------

    public function test_can_create_publisher_with_valid_data(): void
    {
        $response = $this->auth()->postJson('/api/v1/publishers', [
            'name'    => 'Gramedia',
            'address' => 'Jakarta, Indonesia',
            'website' => 'https://gramedia.com',
        ]);

        $response->assertStatus(201)
                 ->assertJsonPath('data.name', 'Gramedia');

        $this->assertDatabaseHas('publishers', ['name' => 'Gramedia']);
    }

    public function test_store_requires_name(): void
    {
        $this->auth()->postJson('/api/v1/publishers', ['website' => 'https://example.com'])
             ->assertStatus(422)
             ->assertJsonPath('errors.name', fn ($v) => !empty($v));
    }

    public function test_store_rejects_duplicate_publisher_name(): void
    {
        Publisher::factory()->create(['name' => 'Existing Publisher']);

        $this->auth()->postJson('/api/v1/publishers', ['name' => 'Existing Publisher'])
             ->assertStatus(422)
             ->assertJsonPath('errors.name', fn ($v) => !empty($v));
    }

    public function test_store_rejects_invalid_website_url(): void
    {
        $this->auth()->postJson('/api/v1/publishers', [
            'name'    => 'Test Publisher',
            'website' => 'not-a-valid-url',
        ])->assertStatus(422)
          ->assertJsonPath('errors.website', fn ($v) => !empty($v));
    }

    // -------------------------------------------------------------------------
    // Show
    // -------------------------------------------------------------------------

    public function test_can_show_publisher_with_books(): void
    {
        $publisher = Publisher::factory()->create();
        $author    = Author::factory()->create();
        Book::factory()->count(2)->create([
            'publisher_id' => $publisher->id,
            'author_id'    => $author->id,
        ]);

        $response = $this->auth()->getJson("/api/v1/publishers/{$publisher->id}");

        $response->assertStatus(200)
                 ->assertJsonPath('data.id', $publisher->id)
                 ->assertJsonCount(2, 'data.books');
    }

    public function test_show_returns_not_found_for_nonexistent_uuid(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->getJson("/api/v1/publishers/{$fakeId}")
             ->assertStatus(404)
             ->assertJsonPath('message', 'Publisher not found');
    }

    public function test_show_returns_route_not_found_for_invalid_uuid_format(): void
    {
        $this->auth()->getJson('/api/v1/publishers/bad-id')
             ->assertStatus(404)
             ->assertJsonPath('message', 'Route not found');
    }

    // -------------------------------------------------------------------------
    // Update
    // -------------------------------------------------------------------------

    public function test_can_update_publisher(): void
    {
        $publisher = Publisher::factory()->create();

        $this->auth()->putJson("/api/v1/publishers/{$publisher->id}", [
            'name' => 'Updated Publisher',
        ])->assertStatus(200)
          ->assertJsonPath('data.name', 'Updated Publisher');

        $this->assertDatabaseHas('publishers', ['id' => $publisher->id, 'name' => 'Updated Publisher']);
    }

    public function test_update_allows_same_name_for_same_publisher(): void
    {
        $publisher = Publisher::factory()->create(['name' => 'Same Name']);

        $this->auth()->patchJson("/api/v1/publishers/{$publisher->id}", [
            'name' => 'Same Name',
        ])->assertStatus(200);
    }

    public function test_update_rejects_duplicate_name_from_another_publisher(): void
    {
        Publisher::factory()->create(['name' => 'Other Publisher']);
        $publisher = Publisher::factory()->create(['name' => 'My Publisher']);

        $this->auth()->patchJson("/api/v1/publishers/{$publisher->id}", [
            'name' => 'Other Publisher',
        ])->assertStatus(422);
    }

    // -------------------------------------------------------------------------
    // Destroy
    // -------------------------------------------------------------------------

    public function test_can_delete_publisher(): void
    {
        $publisher = Publisher::factory()->create();

        $this->auth()->deleteJson("/api/v1/publishers/{$publisher->id}")
             ->assertStatus(200)
             ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('publishers', ['id' => $publisher->id]);
    }
}
