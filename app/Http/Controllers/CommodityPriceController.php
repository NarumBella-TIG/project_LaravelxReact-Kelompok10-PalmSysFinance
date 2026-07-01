<?php

namespace App\Http\Controllers;

use App\Models\CommodityPrice;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CommodityPriceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Price/Index', [
            'prices' => CommodityPrice::orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:50'],
            'price' => ['required', 'numeric', 'min:0'],
            'price_date' => ['required', 'date'],
            'source' => ['required', 'string', 'max:255'],
        ]);

        CommodityPrice::create($data);

        return back();
    }

    public function update(Request $request, CommodityPrice $price): RedirectResponse
    {
        $data = $request->validate([
            'price' => ['required', 'numeric', 'min:0'],
            'price_date' => ['required', 'date'],
            'source' => ['required', 'string', 'max:255'],
        ]);

        $price->update($data);

        return back();
    }

    public function destroy(CommodityPrice $price): RedirectResponse
    {
        $price->delete();

        return back();
    }
}
