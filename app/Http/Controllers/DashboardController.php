<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): mixed
    {
        if ($request->user()->isAdmin()) {
            return redirect()->route('admin.index');
        }

        $user = $request->user();
        $pockets = $user->pockets()->orderBy('id')->get();
        $pocketIds = $pockets->pluck('id');

        $start = Carbon::now()->startOfMonth();
        $end = Carbon::now()->endOfMonth();

        $monthTransactions = Transaction::whereIn('pocket_id', $pocketIds)
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->get();

        $income = (int) $monthTransactions->where('type', 'income')->sum('amount');
        $expense = (int) $monthTransactions->where('type', 'expense')->sum('amount');

        $expenseByCategory = $monthTransactions->where('type', 'expense')
            ->groupBy('category')
            ->map(fn ($items, $category) => [
                'category' => $category,
                'total' => (int) $items->sum('amount'),
            ])
            ->values();

        $recentTransactions = Transaction::whereIn('pocket_id', $pocketIds)
            ->with('pocket')
            ->latest('date')
            ->latest('id')
            ->take(5)
            ->get();

        return Inertia::render('Dashboard', [
            'monthLabel' => Carbon::now()->locale('id')->translatedFormat('F Y'),
            'totalSaldo' => (int) $pockets->sum('balance'),
            'activePocketCount' => $pockets->count(),
            'income' => $income,
            'expense' => $expense,
            'netProfit' => $income - $expense,
            'expenseByCategory' => $expenseByCategory,
            'pockets' => $pockets,
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
