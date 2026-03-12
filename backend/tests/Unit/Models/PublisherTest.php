<?php

namespace Tests\Unit\Models;

use App\Models\Book;
use App\Models\Publisher;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Tests\TestCase;

class PublisherTest extends TestCase
{
    public function test_publisher_has_correct_fillable_fields(): void
    {
        $publisher = new Publisher();

        $this->assertEquals(['name', 'address', 'website'], $publisher->getFillable());
    }

    public function test_publisher_uses_uuid_as_primary_key(): void
    {
        $publisher = new Publisher();

        $this->assertSame('string', $publisher->getKeyType());
        $this->assertFalse($publisher->getIncrementing());
    }

    public function test_publisher_has_many_books_relationship(): void
    {
        $publisher = new Publisher();
        $relation  = $publisher->books();

        $this->assertInstanceOf(HasMany::class, $relation);
        $this->assertInstanceOf(Book::class, $relation->getRelated());
        $this->assertSame('publisher_id', $relation->getForeignKeyName());
    }
}
