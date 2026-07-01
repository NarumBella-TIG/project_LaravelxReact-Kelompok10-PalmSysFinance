<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class PocketSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $owner = User::where('email', 'budi@palmsys.test')->first();

        $owner->pockets()->create([
            'name' => 'Dana Kebun',
            'type' => 'kebun',
            'balance' => 5_000_000,
        ]);

        $owner->pockets()->create([
            'name' => 'Dana Talangan',
            'type' => 'talangan',
            'balance' => 3_000_000,
        ]);
    }
}
