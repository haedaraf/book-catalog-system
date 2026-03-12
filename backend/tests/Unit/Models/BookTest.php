<?php

namespace Tests\Unit\Models;

use App\Models\Author;
use App\Models\Book;
use App\Models\Publisher;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Tests\TestCase;

class BookTest extends TestCase
{
    public function test_book_has_correct_fillable_fields(): void
    {
        $book = new Book();

        $this->assertEquals(
            ['title', 'isbn', 'published_year', 'description', 'author_id', 'publisher_id'],
            $book->getFillable()
        );
    }

    public function test_book_uses_uuid_as_primary_key(): void
    {
        $book = new Book();

        $this->assertSame('string', $book->getKeyType());
        $this->assertFalse($book->getIncrementing());
    }

    public function test_book_belongs_to_author_relationship(): void
    {
        $book     = new Book();
        $relation = $book->author();

        $this->assertInstanceOf(BelongsTo::class, $relation);
        $this->assertInstanceOf(Author::class, $relation->getRelated());
    }

    public function test_book_belongs_to_publisher_relationship(): void
    {
        $book     = new Book();
        $relation = $book->publisher();

        $this->assertInstanceOf(BelongsTo::class, $relation);
        $this->assertInstanceOf(Publisher::class, $relation->getRelated());
    }
}
