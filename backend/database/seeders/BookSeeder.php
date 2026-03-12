<?php

namespace Database\Seeders;

use App\Models\Author;
use App\Models\Book;
use App\Models\Publisher;
use Illuminate\Database\Seeder;

class BookSeeder extends Seeder
{
    public function run(): void
    {
        $books = [
            [
                'title'          => 'Clean Code',
                'isbn'           => '9780132350884',
                'published_year' => 2008,
                'description'    => 'A handbook of agile software craftsmanship.',
                'author'         => 'Robert C. Martin',
                'publisher'      => 'Prentice Hall',
            ],
            [
                'title'          => 'Refactoring',
                'isbn'           => '9780201485677',
                'published_year' => 1999,
                'description'    => 'Improving the design of existing code.',
                'author'         => 'Martin Fowler',
                'publisher'      => 'Addison-Wesley',
            ],
            [
                'title'          => 'Domain-Driven Design',
                'isbn'           => '9780321125217',
                'published_year' => 2003,
                'description'    => 'Tackling complexity in the heart of software.',
                'author'         => 'Eric Evans',
                'publisher'      => 'Addison-Wesley',
            ],
        ];

        foreach ($books as $data) {
            Book::factory()->create([
                'title'          => $data['title'],
                'isbn'           => $data['isbn'],
                'published_year' => $data['published_year'],
                'description'    => $data['description'],
                'author_id'      => Author::where('name', $data['author'])->value('id'),
                'publisher_id'   => Publisher::where('name', $data['publisher'])->value('id'),
            ]);
        }

        Book::factory()
            ->count(20)
            ->recycle(Author::all())
            ->recycle(Publisher::all())
            ->create();
    }
}
