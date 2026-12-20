<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Electronics', 'Fashion', 'Home & Furniture', 'Vehicles', 'Property',
            'Agriculture', 'Beauty', 'Sports', 'Books', 'Services',
        ];

        foreach ($categories as $name) {
            \App\Models\Category::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name],
            );
        }
    }
}
