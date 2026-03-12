<?php

namespace Database\Seeders;

use App\Models\Author;
use Illuminate\Database\Seeder;

class AuthorSeeder extends Seeder
{
    public function run(): void
    {
        // Named demo authors
        $authors = [
            [
                'name'       => 'Robert C. Martin',
                'bio'        => 'American software engineer and author of Clean Code.',
                'birth_date' => '1952-12-05',
            ],
            [
                'name'       => 'Martin Fowler',
                'bio'        => 'Author and software architect known for Refactoring.',
                'birth_date' => '1963-12-18',
            ],
            [
                'name'       => 'Eric Evans',
                'bio'        => 'Author of Domain-Driven Design.',
                'birth_date' => '1965-01-01',
            ],
        ];

        foreach ($authors as $data) {
            Author::factory()->create($data);
        }

        // Additional random authors
        Author::factory()->count(7)->create();
    }
}
