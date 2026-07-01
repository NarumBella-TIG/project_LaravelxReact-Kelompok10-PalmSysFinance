<?php

namespace App\Http\Controllers;

use App\Models\Pocket;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PocketController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Pocket/Index', [
            'pockets' => $request->user()->pockets()->orderBy('id')->get(),
            'pocketTypes' => config('palmsys.pocket_types'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'string', 'in:'.implode(',', array_keys(config('palmsys.pocket_types')))],
            'initial_balance' => ['required', 'numeric', 'min:0'],
        ]);

        $request->user()->pockets()->create([
            'name' => $data['name'],
            'type' => $data['type'],
            'balance' => (int) $data['initial_balance'],
        ]);

        return back();
    }

    public function destroy(Request $request, Pocket $pocket): RedirectResponse
    {
        abort_unless($pocket->user_id === $request->user()->id, 403);

        $pocket->delete();

        return back();
    }

    public function transfer(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'from_pocket_id' => ['required', 'different:to_pocket_id', 'exists:pockets,id'],
            'to_pocket_id' => ['required', 'exists:pockets,id'],
            'amount' => ['required', 'numeric', 'min:1'],
        ]);

        $user = $request->user();
        $from = Pocket::findOrFail($data['from_pocket_id']);
        $to = Pocket::findOrFail($data['to_pocket_id']);

        abort_unless($from->user_id === $user->id && $to->user_id === $user->id, 403);

        if ($data['amount'] > $from->balance) {
            throw ValidationException::withMessages([
                'amount' => 'Saldo pocket asal tidak cukup.',
            ]);
        }

        DB::transaction(function () use ($from, $to, $data) {
            $from->decrement('balance', (int) $data['amount']);
            $to->increment('balance', (int) $data['amount']);
        });

        return back();
    }
}
