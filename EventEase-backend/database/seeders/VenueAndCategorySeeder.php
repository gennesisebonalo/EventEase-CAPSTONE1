<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Venue;
use App\Models\EventCategory;

class VenueAndCategorySeeder extends Seeder
{
    public function run(): void
    {
        // Venues
        Venue::create([
            'name' => 'School Gymnasium',
            'address' => '123 Main St',
            'capacity' => 500,
        ]);
        Venue::create([
            'name' => 'Auditorium',
            'address' => '456 Center Ave',
            'capacity' => 300,
        ]);

        // Event Categories
        EventCategory::create([
            'name' => 'Sports',
            'description' => 'All sports events',
        ]);
        EventCategory::create([
            'name' => 'Academic',
            'description' => 'Academic competitions and fairs',
        ]);
        EventCategory::create([
            'name' => 'Arts',
            'description' => 'Music, drama, and art events',
        ]);
    }
}
