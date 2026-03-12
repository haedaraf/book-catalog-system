<?php

namespace Tests\Feature\V1;

use App\Models\Author;
use App\Models\Book;
use App\Models\Publisher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthorApiTest extends TestCase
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

    public function test_unauthenticated_user_cannot_list_authors(): void
    {
        $this->getJson('/api/v1/authors')
             ->assertStatus(401);
    }

    public function test_can_list_authors_with_pagination_structure(): void
    {
        Author::factory()->count(3)->create();

        $response = $this->auth()->getJson('/api/v1/authors');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'success', 'message',
                     'data'  => [['id', 'name', 'bio', 'birth_date', 'books_count']],
                     'meta'  => ['current_page', 'per_page', 'total', 'last_page', 'from', 'to'],
                 ])
                 ->assertJsonPath('success', true)
                 ->assertJsonPath('meta.total', 3);
    }

    public function test_can_filter_authors_by_partial_name(): void
    {
        Author::factory()->create(['name' => 'Gabriel Garcia Marquez']);
        Author::factory()->create(['name' => 'Stephen King']);

        $response = $this->auth()->getJson('/api/v1/authors?name=Garcia');

        $response->assertStatus(200)
                 ->assertJsonPath('meta.total', 1)
                 ->assertJsonPath('data.0.name', 'Gabriel Garcia Marquez');
    }

    public function test_can_sort_authors_by_name_ascending(): void
    {
        Author::factory()->create(['name' => 'Zara']);
        Author::factory()->create(['name' => 'Aaron']);

        $response = $this->auth()->getJson('/api/v1/authors?sort_by=name&sort_dir=asc');

        $response->assertStatus(200)
                 ->assertJsonPath('data.0.name', 'Aaron');
    }

    public function test_can_control_per_page(): void
    {
        Author::factory()->count(5)->create();

        $response = $this->auth()->getJson('/api/v1/authors?per_page=2');

        $response->assertStatus(200)
                 ->assertJsonPath('meta.per_page', 2)
                 ->assertJsonCount(2, 'data');
    }

    public function test_index_rejects_invalid_sort_by_value(): void
    {
        $this->auth()->getJson('/api/v1/authors?sort_by=invalid_column')
             ->assertStatus(422)
             ->assertJsonPath('success', false);
    }

    // -------------------------------------------------------------------------
    // Store
    // -------------------------------------------------------------------------

    public function test_can_create_author_with_valid_data(): void
    {
        $response = $this->auth()->postJson('/api/v1/authors', [
            'name'       => 'F. Scott Fitzgerald',
            'bio'        => 'American novelist.',
            'birth_date' => '1896-09-24',
        ]);

        $response->assertStatus(201)
                 ->assertJsonPath('success', true)
                 ->assertJsonPath('data.name', 'F. Scott Fitzgerald');

        $this->assertDatabaseHas('authors', ['name' => 'F. Scott Fitzgerald']);
    }

    public function test_can_create_author_with_only_name(): void
    {
        $this->auth()->postJson('/api/v1/authors', ['name' => 'Minimal Author'])
             ->assertStatus(201);
    }

    public function test_store_requires_name(): void
    {
        $this->auth()->postJson('/api/v1/authors', ['bio' => 'No name provided'])
             ->assertStatus(422)
             ->assertJsonPath('errors.name', fn ($v) => !empty($v));
    }

    public function test_store_rejects_name_longer_than_255_chars(): void
    {
        $this->auth()->postJson('/api/v1/authors', ['name' => str_repeat('a', 256)])
             ->assertStatus(422)
             ->assertJsonPath('errors.name', fn ($v) => !empty($v));
    }

    public function test_store_rejects_birth_date_in_the_future(): void
    {
        $this->auth()->postJson('/api/v1/authors', [
            'name'       => 'Future Person',
            'birth_date' => date('Y-m-d', strtotime('+1 year')),
        ])->assertStatus(422)
          ->assertJsonPath('errors.birth_date', fn ($v) => !empty($v));
    }

    // -------------------------------------------------------------------------
    // Show
    // -------------------------------------------------------------------------

    public function test_can_show_author(): void
    {
        $author = Author::factory()->create();

        $response = $this->auth()->getJson("/api/v1/authors/{$author->id}");

        $response->assertStatus(200)
                 ->assertJsonPath('success', true)
                 ->assertJsonPath('data.id', $author->id)
                 ->assertJsonPath('data.name', $author->name)
                 ->assertJsonStructure(['data' => ['books']]);
    }

    public function test_show_author_includes_books_with_publisher(): void
    {
        $author    = Author::factory()->create();
        $publisher = Publisher::factory()->create();
        Book::factory()->create(['author_id' => $author->id, 'publisher_id' => $publisher->id]);

        $response = $this->auth()->getJson("/api/v1/authors/{$author->id}");

        $response->assertStatus(200)
                 ->assertJsonCount(1, 'data.books')
                 ->assertJsonStructure(['data' => ['books' => [['id', 'title', 'publisher']]]]);
    }

    public function test_show_returns_not_found_for_nonexistent_uuid(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->getJson("/api/v1/authors/{$fakeId}")
             ->assertStatus(404)
             ->assertJsonPath('message', 'Author not found');
    }

    public function test_show_returns_route_not_found_for_invalid_uuid_format(): void
    {
        $this->auth()->getJson('/api/v1/authors/not-a-uuid')
             ->assertStatus(404)
             ->assertJsonPath('message', 'Route not found');
    }

    // -------------------------------------------------------------------------
    // Update
    // -------------------------------------------------------------------------

    public function test_can_fully_update_author(): void
    {
        $author = Author::factory()->create();

        $response = $this->auth()->putJson("/api/v1/authors/{$author->id}", [
            'name' => 'Updated Name',
        ]);

        $response->assertStatus(200)
                 ->assertJsonPath('data.name', 'Updated Name');

        $this->assertDatabaseHas('authors', ['id' => $author->id, 'name' => 'Updated Name']);
    }

    public function test_can_partially_update_author_without_sending_all_fields(): void
    {
        $author = Author::factory()->create(['bio' => 'Original bio']);

        $this->auth()->patchJson("/api/v1/authors/{$author->id}", ['name' => 'New Name'])
             ->assertStatus(200);

        $this->assertDatabaseHas('authors', [
            'id'  => $author->id,
            'bio' => 'Original bio',
        ]);
    }

    public function test_update_returns_not_found_for_nonexistent_author(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->putJson("/api/v1/authors/{$fakeId}", ['name' => 'X'])
             ->assertStatus(404)
             ->assertJsonPath('message', 'Author not found');
    }

    // -------------------------------------------------------------------------
    // Destroy
    // -------------------------------------------------------------------------

    public function test_can_delete_author(): void
    {
        $author = Author::factory()->create();

        $this->auth()->deleteJson("/api/v1/authors/{$author->id}")
             ->assertStatus(200)
             ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('authors', ['id' => $author->id]);
    }

    public function test_delete_returns_not_found_for_nonexistent_author(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->deleteJson("/api/v1/authors/{$fakeId}")
             ->assertStatus(404);
    }
}
