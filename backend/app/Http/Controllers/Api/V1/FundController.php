<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Contribution;
use App\Models\Expense;
use App\Models\Fund;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FundController extends Controller
{
    public function index(): JsonResponse
    {
        $funds = $this->funds();
        $transactions = collect()
            ->concat(Contribution::with(['fund', 'contributor:id,name'])->latest('contributed_at')->get()->map(
                fn (Contribution $item) => $this->contribution($item)
            ))
            ->concat(Expense::with(['fund', 'logger:id,name'])->latest('expended_at')->get()->map(
                fn (Expense $item) => $this->expense($item)
            ))
            ->sortByDesc('date')
            ->values();

        return response()->json(['funds' => $funds, 'transactions' => $transactions]);
    }

    public function storeExpense(Request $request): JsonResponse
    {
        abort_unless($request->user()->isParent(), 403);

        $validated = $request->validate([
            'fund' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'description' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date'],
        ]);

        $expense = DB::transaction(function () use ($validated, $request) {
            $fund = Fund::firstOrCreate(['name' => $validated['fund']]);
            $expense = Expense::create([
                'fund_id' => $fund->id,
                'logged_by' => $request->user()->id,
                'amount' => $validated['amount'],
                'description' => $validated['description'],
                'expended_at' => $validated['date'],
            ]);
            $fund->decrement('current_balance', $validated['amount']);
            return $expense;
        });

        return response()->json($this->expense($expense->load(['fund', 'logger:id,name'])), 201);
    }

    public function storeContribution(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fund' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'notes' => ['nullable', 'string', 'max:255'],
            'date' => ['required', 'date'],
        ]);

        $contribution = DB::transaction(function () use ($validated, $request) {
            $fund = Fund::firstOrCreate(['name' => $validated['fund']]);
            $contribution = Contribution::create([
                'fund_id' => $fund->id,
                'contributor_id' => $request->user()->id,
                'amount' => $validated['amount'],
                'notes' => $validated['notes'] ?? null,
                'contributed_at' => $validated['date'],
            ]);
            $fund->increment('current_balance', $validated['amount']);
            return $contribution;
        });

        return response()->json($this->contribution($contribution->load(['fund', 'contributor:id,name'])), 201);
    }

    private function funds()
    {
        return collect([
            'College Fund',
            '2nd Birthday Fund',
            'Clothing & Daily Care',
        ])->map(fn (string $name) => Fund::firstOrCreate(['name' => $name]))
            ->map(fn (Fund $fund) => ['name' => $fund->name, 'balance' => (float) $fund->current_balance])
            ->values();
    }

    private function contribution(Contribution $item): array
    {
        return [
            'id' => $item->id,
            'type' => 'contribution',
            'user' => $item->contributor?->name ?? 'Family member',
            'amount' => (float) $item->amount,
            'fund' => $item->fund->name,
            'date' => $item->contributed_at->toDateString(),
            'description' => $item->notes ?? 'Family contribution',
        ];
    }

    private function expense(Expense $item): array
    {
        return [
            'id' => $item->id,
            'type' => 'expense',
            'user' => $item->logger?->name ?? 'Parent',
            'amount' => -((float) $item->amount),
            'fund' => $item->fund->name,
            'date' => $item->expended_at->toDateString(),
            'description' => $item->description,
        ];
    }
}
