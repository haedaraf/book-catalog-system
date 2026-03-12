<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Publisher>
 */
class PublisherFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name'    => fake()->unique()->company(),
            'address' => fake()->address(),
            'website' => fake()->url(),
        ];
    }
}
