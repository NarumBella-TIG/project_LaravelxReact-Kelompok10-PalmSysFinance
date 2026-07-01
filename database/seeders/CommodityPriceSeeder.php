<?php

namespace Database\Seeders;

use App\Models\CommodityPrice;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class CommodityPriceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $today = Carbon::now()->toDateString();

        CommodityPrice::create([
            'name' => 'Tandan Buah Segar (TBS)',
            'unit' => 'kg',
            'price' => 2150,
            'price_date' => $today,
            'source' => 'Disbun Provinsi',
        ]);

        CommodityPrice::create([
            'name' => 'Pupuk Urea',
            'unit' => 'kg',
            'price' => 6500,
            'price_date' => $today,
            'source' => 'Distributor Pupuk Lokal',
        ]);

        CommodityPrice::create([
            'name' => 'Pupuk NPK Mutiara',
            'unit' => 'kg',
            'price' => 12500,
            'price_date' => $today,
            'source' => 'Toko Tani Makmur',
        ]);

        CommodityPrice::create([
            'name' => 'Pupuk MOP (KCl)',
            'unit' => 'kg',
            'price' => 11000,
            'price_date' => $today,
            'source' => 'Distributor Pupuk Lokal',
        ]);

        CommodityPrice::create([
            'name' => 'Herbisida Roundup',
            'unit' => 'liter',
            'price' => 85000,
            'price_date' => $today,
            'source' => 'Toko Pertanian',
        ]);
    }
}
