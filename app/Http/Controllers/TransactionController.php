<?php

namespace App\Http\Controllers;

use App\Models\Pocket;
use App\Models\Transaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function index(Request $request): Response
    {
        $pocketIds = $request->user()->pockets()->pluck('id');

        return Inertia::render('Transaction/Index', [
            'transactions' => Transaction::whereIn('pocket_id', $pocketIds)
                ->with('pocket')
                ->latest('date')
                ->latest('id')
                ->get(),
            'pockets' => $request->user()->pockets()->orderBy('id')->get(),
            'categories' => config('palmsys.transaction_categories'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'pocket_id' => ['required', 'exists:pockets,id'],
            'client_uuid' => ['nullable', 'uuid'],
            'type' => ['required', 'in:income,expense'],
            'category' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:1'],
            'date' => ['required', 'date'],
            'photo' => ['nullable', 'image', 'max:4096'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $pocket = Pocket::findOrFail($data['pocket_id']);
        abort_unless($pocket->user_id === $request->user()->id, 403);

        if (
            ! empty($data['client_uuid']) &&
            Transaction::where('client_uuid', $data['client_uuid'])->exists()
        ) {
            return back();
        }

        $photoPath = $request->file('photo')?->store('nota', 'public');

        DB::transaction(function () use ($pocket, $data, $photoPath) {
            $pocket->transactions()->create([
                'client_uuid' => $data['client_uuid'] ?? null,
                'type' => $data['type'],
                'category' => $data['category'],
                'amount' => (int) $data['amount'],
                'date' => $data['date'],
                'photo_path' => $photoPath,
                'description' => $data['description'] ?? null,
            ]);

            $pocket->increment('balance', $data['type'] === 'income' ? (int) $data['amount'] : -(int) $data['amount']);
        });

        return back();
    }
}
