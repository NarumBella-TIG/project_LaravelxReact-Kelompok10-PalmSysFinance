<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
            'name' => 'Admin PalmSys',
            'email' => 'admin@palmsys.test',
            'phone' => '081200000001',
            'role' => 'admin',
            'password' => Hash::make('password'),
        ]);

        User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi@palmsys.test',
            'phone' => '081200000002',
            'role' => 'owner',
            'password' => Hash::make('password'),
        ]);

        User::create([
            'name' => 'Siti Aminah',
            'email' => 'siti@palmsys.test',
            'phone' => '081200000003',
            'role' => 'owner',
            'password' => Hash::make('password'),
        ]);
    }
}
