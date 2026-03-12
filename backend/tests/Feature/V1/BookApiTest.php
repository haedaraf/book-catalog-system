<?php

namespace Tests\Feature\V1;

use App\Models\Author;
use App\Models\Book;
use App\Models\Publisher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookApiTest extends TestCase
{
    use RefreshDatabase;

    private User      $user;
    private Author    $author;
    private Publisher $publisher;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user      = User::factory()->create();
        $this->author    = Author::factory()->create();
        $this->publisher = Publisher::factory()->create();
    }

    private function auth(): static
    {
        return $this->actingAs($this->user, 'api');
    }

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'title'          => 'The Great Gatsby',
            'isbn'           => '978-0743273565',
            'published_year' => 1925,
            'description'    => 'A novel about the Jazz Age.',
            'author_id'      => $this->author->id,
            'publisher_id'   => $this->publisher->id,
        ], $overrides);
    }

    // -------------------------------------------------------------------------
    // Index
    // -------------------------------------------------------------------------

    public function test_unauthenticated_user_cannot_list_books(): void
    {
        $this->getJson('/api/v1/books')->assertStatus(401);
    }

    public function test_can_list_books_with_pagination(): void
    {
        Book::factory()->count(3)->create([
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $response = $this->auth()->getJson('/api/v1/books');

        $response->assertStatus(200)
                 ->assertJsonPath('success', true)
                 ->assertJsonPath('meta.total', 3)
                 ->assertJsonStructure([
                     'data' => [['id', 'title', 'isbn', 'author', 'publisher']],
                     'meta' => ['current_page', 'per_page', 'total', 'last_page'],
                 ]);
    }

    public function test_can_filter_books_by_partial_title(): void
    {
        Book::factory()->create([
            'title'        => 'Harry Potter',
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);
        Book::factory()->create([
            'title'        => 'Lord of the Rings',
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $response = $this->auth()->getJson('/api/v1/books?title=Harry');

        $response->assertStatus(200)
                 ->assertJsonPath('meta.total', 1)
                 ->assertJsonPath('data.0.title', 'Harry Potter');
    }

    public function test_can_filter_books_by_author_id(): void
    {
        $otherAuthor = Author::factory()->create();
        Book::factory()->create(['author_id' => $this->author->id, 'publisher_id' => $this->publisher->id]);
        Book::factory()->create(['author_id' => $otherAuthor->id, 'publisher_id' => $this->publisher->id]);

        $response = $this->auth()->getJson("/api/v1/books?author_id={$this->author->id}");

        $response->assertStatus(200)
                 ->assertJsonPath('meta.total', 1);
    }

    public function test_can_filter_books_by_publisher_id(): void
    {
        $otherPublisher = Publisher::factory()->create();
        Book::factory()->create(['author_id' => $this->author->id, 'publisher_id' => $this->publisher->id]);
        Book::factory()->create(['author_id' => $this->author->id, 'publisher_id' => $otherPublisher->id]);

        $response = $this->auth()->getJson("/api/v1/books?publisher_id={$this->publisher->id}");

        $response->assertStatus(200)
                 ->assertJsonPath('meta.total', 1);
    }

    public function test_can_sort_books_by_title(): void
    {
        Book::factory()->create(['title' => 'Zebra', 'author_id' => $this->author->id, 'publisher_id' => $this->publisher->id]);
        Book::factory()->create(['title' => 'Apple', 'author_id' => $this->author->id, 'publisher_id' => $this->publisher->id]);

        $response = $this->auth()->getJson('/api/v1/books?sort_by=title&sort_dir=asc');

        $response->assertStatus(200)
                 ->assertJsonPath('data.0.title', 'Apple');
    }

    // -------------------------------------------------------------------------
    // Store
    // -------------------------------------------------------------------------

    public function test_can_create_book_with_valid_data(): void
    {
        $response = $this->auth()->postJson('/api/v1/books', $this->validPayload());

        $response->assertStatus(201)
                 ->assertJsonPath('data.title', 'The Great Gatsby')
                 ->assertJsonStructure(['data' => ['id', 'title', 'isbn', 'author', 'publisher']]);

        $this->assertDatabaseHas('books', ['title' => 'The Great Gatsby']);
    }

    public function test_store_requires_title(): void
    {
        $payload = $this->validPayload();
        unset($payload['title']);

        $this->auth()->postJson('/api/v1/books', $payload)
             ->assertStatus(422)
             ->assertJsonPath('errors.title', fn ($v) => !empty($v));
    }

    public function test_store_requires_valid_author_id(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->postJson('/api/v1/books', $this->validPayload(['author_id' => $fakeId]))
             ->assertStatus(422)
             ->assertJsonPath('errors.author_id', fn ($v) => !empty($v));
    }

    public function test_store_requires_valid_publisher_id(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->postJson('/api/v1/books', $this->validPayload(['publisher_id' => $fakeId]))
             ->assertStatus(422)
             ->assertJsonPath('errors.publisher_id', fn ($v) => !empty($v));
    }

    public function test_store_rejects_duplicate_isbn(): void
    {
        Book::factory()->create([
            'isbn'         => '978-0743273565',
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $this->auth()->postJson('/api/v1/books', $this->validPayload())
             ->assertStatus(422)
             ->assertJsonPath('errors.isbn', fn ($v) => !empty($v));
    }

    public function test_store_rejects_published_year_in_the_future(): void
    {
        $this->auth()->postJson('/api/v1/books', $this->validPayload([
            'published_year' => (int) date('Y') + 1,
        ]))->assertStatus(422)
           ->assertJsonPath('errors.published_year', fn ($v) => !empty($v));
    }

    // -------------------------------------------------------------------------
    // Show
    // -------------------------------------------------------------------------

    public function test_can_show_book_with_author_and_publisher(): void
    {
        $book = Book::factory()->create([
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $response = $this->auth()->getJson("/api/v1/books/{$book->id}");

        $response->assertStatus(200)
                 ->assertJsonPath('data.id', $book->id)
                 ->assertJsonPath('data.author.id', $this->author->id)
                 ->assertJsonPath('data.publisher.id', $this->publisher->id);
    }

    public function test_show_returns_not_found_for_nonexistent_uuid(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->getJson("/api/v1/books/{$fakeId}")
             ->assertStatus(404)
             ->assertJsonPath('message', 'Book not found');
    }

    public function test_show_returns_route_not_found_for_invalid_uuid_format(): void
    {
        $this->auth()->getJson('/api/v1/books/not-a-uuid')
             ->assertStatus(404)
             ->assertJsonPath('message', 'Route not found');
    }

    // -------------------------------------------------------------------------
    // Update
    // -------------------------------------------------------------------------

    public function test_can_update_book_title(): void
    {
        $book = Book::factory()->create([
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $this->auth()->patchJson("/api/v1/books/{$book->id}", [
            'title' => 'New Title',
        ])->assertStatus(200)
          ->assertJsonPath('data.title', 'New Title');

        $this->assertDatabaseHas('books', ['id' => $book->id, 'title' => 'New Title']);
    }

    public function test_update_allows_same_isbn_for_same_book(): void
    {
        $book = Book::factory()->create([
            'isbn'         => '978-0000000001',
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $this->auth()->patchJson("/api/v1/books/{$book->id}", [
            'isbn' => '978-0000000001',
        ])->assertStatus(200);
    }

    public function test_update_rejects_isbn_already_used_by_another_book(): void
    {
        Book::factory()->create([
            'isbn'         => '978-0000000001',
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);
        $book = Book::factory()->create([
            'isbn'         => '978-0000000002',
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $this->auth()->patchJson("/api/v1/books/{$book->id}", [
            'isbn' => '978-0000000001',
        ])->assertStatus(422);
    }

    // -------------------------------------------------------------------------
    // Destroy
    // -------------------------------------------------------------------------

    public function test_can_delete_book(): void
    {
        $book = Book::factory()->create([
            'author_id'    => $this->author->id,
            'publisher_id' => $this->publisher->id,
        ]);

        $this->auth()->deleteJson("/api/v1/books/{$book->id}")
             ->assertStatus(200)
             ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('books', ['id' => $book->id]);
    }

    public function test_delete_returns_not_found_for_nonexistent_book(): void
    {
        $fakeId = '00000000-0000-0000-0000-000000000000';

        $this->auth()->deleteJson("/api/v1/books/{$fakeId}")
             ->assertStatus(404);
    }
}
