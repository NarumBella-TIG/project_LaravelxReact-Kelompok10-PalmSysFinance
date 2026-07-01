<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'unit', 'price', 'price_date', 'source'])]
class CommodityPrice extends Model
{
    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'price_date' => 'date',
        ];
    }
}
