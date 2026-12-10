<?php

namespace App\Http\Controllers\Admin\Staff;

use App\Http\Controllers\Controller;
use App\Models\Salary;
use App\Models\Staff;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SalaryController extends Controller
{
    public function index(Request $request): Response
    {
        $month = min(max((int) $request->input('month', now()->month), 1), 12);
        $year = min(max((int) $request->input('year', now()->year), 2000), 2100);

        $filters = [
            'month' => (string) $month,
            'year' => (string) $year,
            'status' => $request->string('status')->toString(),
            'search' => $request->string('search')->toString(),
        ];

        $baseQuery = Salary::query()->where('month', $month)->where('year', $year);

        $salaries = (clone $baseQuery)
            ->with('staff:id,staff_code,name,designation,image')
            ->when($filters['status'], fn ($query, $status) => $query->where('status', $status))
            ->when($filters['search'], fn ($query, $search) => $query
                ->whereHas('staff', fn ($staff) => $staff
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('staff_code', 'like', "%{$search}%")))
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Salary $salary) => [
                'id' => $salary->id,
                'staff' => $salary->staff ? [
                    'id' => $salary->staff->id,
                    'name' => $salary->staff->name,
                    'staff_code' => $salary->staff->staff_code,
                    'designation' => $salary->staff->designation,
                    'image' => $salary->staff->image,
                ] : null,
                'month' => $salary->month,
                'year' => $salary->year,
                'basic' => (float) $salary->basic,
                'allowances' => (float) $salary->allowances,
                'deductions' => (float) $salary->deductions,
                'net_salary' => (float) $salary->net_salary,
                'paid_on' => $salary->paid_on?->toDateString(),
                'status' => $salary->status,
                'notes' => $salary->notes,
            ]);

        $periodTotal = (float) (clone $baseQuery)->sum('net_salary');
        $paidTotal = (float) (clone $baseQuery)->where('status', Salary::STATUS_PAID)->sum('net_salary');
        $pendingTotal = (float) (clone $baseQuery)->where('status', Salary::STATUS_PENDING)->sum('net_salary');

        return Inertia::render('Admin/Staff/Salaries/Index', [
            'salaries' => $salaries,
            'filters' => $filters,
            'statuses' => Salary::STATUSES,
            'periodLabel' => now()->setDate($year, $month, 1)->format('F Y'),
            'stats' => [
                'payroll_total' => $periodTotal,
                'paid_total' => $paidTotal,
                'pending_total' => $pendingTotal,
                'payslips' => (clone $baseQuery)->count(),
            ],
        ]);
    }

    public function generate(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'month' => ['required', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'between:2000,2100'],
        ]);

        $created = 0;

        Staff::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->each(function (Staff $staff) use ($data, &$created) {
                $salary = Salary::query()->firstOrCreate(
                    [
                        'staff_id' => $staff->id,
                        'month' => $data['month'],
                        'year' => $data['year'],
                    ],
                    [
                        'basic' => $staff->salary,
                        'allowances' => 0,
                        'deductions' => 0,
                        'net_salary' => $staff->salary,
                        'status' => Salary::STATUS_PENDING,
                    ],
                );

                if ($salary->wasRecentlyCreated) {
                    $created++;
                }
            });

        $period = now()->setDate($data['year'], $data['month'], 1)->format('F Y');

        return back()->with('success', "Payroll for {$period} generated. {$created} new payslip(s) created.");
    }

    public function update(Request $request, Salary $salary): RedirectResponse
    {
        $data = $request->validate([
            'basic' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'allowances' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'deductions' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'status' => ['required', Rule::in(Salary::STATUSES)],
            'paid_on' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $allowances = (float) ($data['allowances'] ?? 0);
        $deductions = (float) ($data['deductions'] ?? 0);
        $net = max(0, round((float) $data['basic'] + $allowances - $deductions, 2));

        $salary->update([
            'basic' => $data['basic'],
            'allowances' => $allowances,
            'deductions' => $deductions,
            'net_salary' => $net,
            'status' => $data['status'],
            'paid_on' => $data['status'] === Salary::STATUS_PAID
                ? ($data['paid_on'] ?? now()->toDateString())
                : null,
            'notes' => $data['notes'] ?? null,
        ]);

        return back()->with('success', 'Payslip updated successfully.');
    }

    public function destroy(Salary $salary): RedirectResponse
    {
        $salary->delete();

        return back()->with('success', 'Payslip deleted successfully.');
    }
}
