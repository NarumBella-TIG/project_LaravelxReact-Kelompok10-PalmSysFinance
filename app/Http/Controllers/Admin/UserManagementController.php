<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    public function index(): Response
    {
        $owners = User::where('role', 'owner')
            ->withCount(['pockets', 'pockets as transaction_count' => function ($q) {
                $q->join('transactions', 'pockets.id', '=', 'transactions.pocket_id');
            }])
            ->orderBy('name')
            ->get()
            ->map(fn (User $owner) => [
                'id'                => $owner->id,
                'name'              => $owner->name,
                'email'             => $owner->email,
                'phone'             => $owner->phone ?? '-',
                'pocket_count'      => $owner->pockets_count,
                'transaction_count' => $owner->transaction_count ?? 0,
                'joined_at'         => Carbon::parse($owner->created_at)->locale('id')->translatedFormat('d M Y'),
            ]);

        return Inertia::render('Admin/Index', [
            'owners'            => $owners->values(),
            'totalOwners'       => $owners->count(),
            'totalTransactions' => $owners->sum('transaction_count'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'unique:users,email'],
            'phone'    => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        User::create([
            'name'     => $data['name'],
            'email'    => $data['email'],
            'phone'    => $data['phone'] ?? null,
            'role'     => 'owner',
            'password' => Hash::make($data['password']),
        ]);

        return back();
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $data = $request->validate([
            'name'  => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email,' . $user->id],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $user->update($data);

        return back();
    }

    public function updatePassword(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin(), 403);

        $data = $request->validate([
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $user->update(['password' => Hash::make($data['password'])]);

        return back();
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        abort_if($user->isAdmin() || $user->id === $request->user()->id, 403);

        $user->delete();

        return back();
    }
}
