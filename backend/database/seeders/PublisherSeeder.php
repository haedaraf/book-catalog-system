<?php

namespace Database\Seeders;

use App\Models\Publisher;
use Illuminate\Database\Seeder;

class PublisherSeeder extends Seeder
{
    public function run(): void
    {
        $publishers = [
            [
                'name'    => 'Prentice Hall',
                'address' => 'New Jersey, USA',
                'website' => 'https://www.pearson.com',
            ],
            [
                'name'    => 'Addison-Wesley',
                'address' => 'Boston, USA',
                'website' => 'https://www.pearson.com',
            ],
            [
                'name'    => "O'Reilly Media",
                'address' => 'California, USA',
                'website' => 'https://www.oreilly.com',
            ],
        ];

        foreach ($publishers as $data) {
            Publisher::factory()->create($data);
        }

        Publisher::factory()->count(5)->create();
    }
}
