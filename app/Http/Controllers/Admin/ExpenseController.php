<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    use HandlesImages;

    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'category' => $request->string('category')->toString(),
            'method' => $request->string('method')->toString(),
            'from' => $request->string('from')->toString(),
            'to' => $request->string('to')->toString(),
        ];

        $expenses = Expense::query()
            ->with(['category:id,name', 'creator:id,name'])
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")))
            ->when($filters['category'], fn ($query, $category) => $query->where('expense_category_id', $category))
            ->when($filters['method'], fn ($query, $method) => $query->where('payment_method', $method))
            ->when($filters['from'], fn ($query, $from) => $query->whereDate('expense_date', '>=', $from))
            ->when($filters['to'], fn ($query, $to) => $query->whereDate('expense_date', '<=', $to))
            ->latest('expense_date')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Expense $expense) => [
                'id' => $expense->id,
                'title' => $expense->title,
                'category' => $expense->category?->name,
                'category_id' => $expense->expense_category_id,
                'amount' => (float) $expense->amount,
                'payment_method' => $expense->payment_method,
                'expense_date' => $expense->expense_date?->toDateString(),
                'description' => $expense->description,
                'attachment' => $expense->attachment,
                'created_by' => $expense->creator?->name,
            ]);

        $byCategory = ExpenseCategory::query()
            ->withSum('expenses', 'amount')
            ->withCount('expenses')
            ->get()
            ->map(fn (ExpenseCategory $category) => [
                'name' => $category->name,
                'amount' => (float) ($category->expenses_sum_amount ?? 0),
                'count' => $category->expenses_count,
            ])
            ->filter(fn (array $row) => $row['amount'] > 0)
            ->sortByDesc('amount')
            ->values();

        $uncategorized = (float) Expense::query()->whereNull('expense_category_id')->sum('amount');
        if ($uncategorized > 0) {
            $byCategory->push(['name' => 'Uncategorised', 'amount' => $uncategorized, 'count' => Expense::query()->whereNull('expense_category_id')->count()]);
        }

        $monthly = collect(range(5, 0))->map(function (int $offset) {
            $start = now()->copy()->subMonths($offset)->startOfMonth();

            return [
                'label' => $start->format('M'),
                'amount' => (float) Expense::query()
                    ->whereBetween('expense_date', [$start->toDateString(), $start->copy()->endOfMonth()->toDateString()])
                    ->sum('amount'),
            ];
        });

        $startOfMonth = now()->startOfMonth()->toDateString();
        $endOfMonth = now()->endOfMonth()->toDateString();

        return Inertia::render('Admin/Finance/Expenses/Index', [
            'expenses' => $expenses,
            'filters' => $filters,
            'categories' => ExpenseCategory::query()
                ->withCount('expenses')
                ->orderBy('name')
                ->get(['id', 'name', 'description']),
            'paymentMethods' => Expense::PAYMENT_METHODS,
            'byCategory' => $byCategory,
            'monthly' => $monthly,
            'stats' => [
                'total_amount' => (float) Expense::query()->sum('amount'),
                'this_month' => (float) Expense::query()->whereBetween('expense_date', [$startOfMonth, $endOfMonth])->sum('amount'),
                'today' => (float) Expense::query()->whereDate('expense_date', now()->toDateString())->sum('amount'),
                'count' => Expense::query()->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Finance/Expenses/Form', [
            'expense' => null,
            'categories' => ExpenseCategory::query()->orderBy('name')->get(['id', 'name']),
            'paymentMethods' => Expense::PAYMENT_METHODS,
            'today' => now()->toDateString(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['created_by'] = auth()->id();
        $data['attachment'] = $this->storeImage($request->file('attachment'), null, 'expenses');

        Expense::query()->create($data);

        return redirect()->route('admin.expenses.index')
            ->with('success', 'Expense recorded successfully.');
    }

    public function edit(Expense $expense): Response
    {
        return Inertia::render('Admin/Finance/Expenses/Form', [
            'expense' => [
                'id' => $expense->id,
                'title' => $expense->title,
                'expense_category_id' => $expense->expense_category_id,
                'amount' => (float) $expense->amount,
                'payment_method' => $expense->payment_method,
                'expense_date' => $expense->expense_date?->toDateString(),
                'description' => $expense->description,
                'attachment' => $expense->attachment,
            ],
            'categories' => ExpenseCategory::query()->orderBy('name')->get(['id', 'name']),
            'paymentMethods' => Expense::PAYMENT_METHODS,
            'today' => now()->toDateString(),
        ]);
    }

    public function update(Request $request, Expense $expense): RedirectResponse
    {
        $data = $this->validated($request);
        $data['attachment'] = $this->storeImage($request->file('attachment'), $expense->attachment, 'expenses');

        $expense->update($data);

        return redirect()->route('admin.expenses.index')
            ->with('success', 'Expense updated successfully.');
    }

    public function destroy(Expense $expense): RedirectResponse
    {
        $this->deleteImage($expense->attachment, 'expenses');
        $expense->delete();

        return redirect()->route('admin.expenses.index')
            ->with('success', 'Expense deleted successfully.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'expense_category_id' => ['nullable', 'exists:expense_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'payment_method' => ['required', Rule::in(Expense::PAYMENT_METHODS)],
            'expense_date' => ['required', 'date'],
            'description' => ['nullable', 'string', 'max:2000'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);
    }
}
