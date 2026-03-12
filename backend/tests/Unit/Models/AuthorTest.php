<?php

namespace Tests\Unit\Models;

use App\Models\Author;
use App\Models\Book;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Tests\TestCase;

class AuthorTest extends TestCase
{
    public function test_author_has_correct_fillable_fields(): void
    {
        $author = new Author();

        $this->assertEquals(['name', 'bio', 'birth_date'], $author->getFillable());
    }

    public function test_author_uses_uuid_as_primary_key(): void
    {
        $author = new Author();

        $this->assertSame('string', $author->getKeyType());
        $this->assertFalse($author->getIncrementing());
    }

    public function test_author_has_many_books_relationship(): void
    {
        $author = new Author();
        $relation = $author->books();

        $this->assertInstanceOf(HasMany::class, $relation);
        $this->assertInstanceOf(Book::class, $relation->getRelated());
        $this->assertSame('author_id', $relation->getForeignKeyName());
    }
}
