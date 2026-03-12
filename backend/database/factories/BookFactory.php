<?php

namespace Database\Factories;

use App\Models\Author;
use App\Models\Publisher;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Book>
 */
class BookFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title'          => fake()->sentence(3),
            'isbn'           => fake()->unique()->numerify('978-##########'),
            'published_year' => fake()->numberBetween(1950, (int) date('Y')),
            'description'    => fake()->paragraph(),
            'author_id'      => Author::factory(),
            'publisher_id'   => Publisher::factory(),
        ];
    }
}
