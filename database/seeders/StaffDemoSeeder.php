<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Salary;
use App\Models\Staff;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class StaffDemoSeeder extends Seeder
{
    public function run(): void
    {
        $definitions = [
            ['STF-001', 'Demo Admin', 'admin.demo@restaurant.test', 'Operations Admin', 110000, 3, null],
            ['STF-002', 'Demo Manager', 'manager@restaurant.test', 'Restaurant Manager', 95000, 4, null],
            ['STF-003', 'Demo Cashier', 'cashier@restaurant.test', 'Cashier', 55000, 2, null],
            ['STF-004', 'Demo Chef', 'chef@restaurant.test', 'Head Chef', 120000, 5, 'assets/images/chefs/head-chef.jpg'],
            ['STF-005', 'Demo Waiter', 'waiter@restaurant.test', 'Senior Waiter', 42000, 2, null],
            ['STF-006', 'Demo Inventory', 'inventory@restaurant.test', 'Inventory Manager', 70000, 3, null],
            ['STF-007', 'Ayesha Siddiqui', 'ayesha.chef@restaurant.test', 'Sous Chef', 85000, 2, 'assets/images/chefs/chef-plating.jpg'],
            ['STF-008', 'Bilal Hussain', 'bilal.kitchen@restaurant.test', 'Line Cook', 50000, 1, null],
            ['STF-009', 'Zara Malik', 'zara.front@restaurant.test', 'Hostess', 38000, 1, null],
            ['STF-010', 'Omar Farooq', 'omar.bar@restaurant.test', 'Bartender', 45000, 1, null],
        ];

        $staff = collect($definitions)->map(function (array $row) {
            [$code, $name, $email, $designation, $salary, $years, $image] = $row;
            $user = User::query()->where('email', $email)->first();

            return Staff::query()->updateOrCreate(
                ['staff_code' => $code],
                [
                    'user_id' => $user?->id,
                    'name' => $name,
                    'email' => $email,
                    'phone' => '+92 300 000'.substr($code, -3),
                    'designation' => $designation,
                    'salary' => $salary,
                    'joining_date' => now()->subYears($years)->startOfMonth()->toDateString(),
                    'image' => $image,
                    'is_active' => true,
                ],
            );
        });

        $staff->each(function (Staff $member, int $index) {
            for ($day = 0; $day < 14; $day++) {
                $date = now()->subDays($day)->toDateString();
                $pattern = ($index * 3 + $day) % 11;

                $status = match (true) {
                    $pattern === 0 => Attendance::STATUS_ABSENT,
                    $pattern === 1 => Attendance::STATUS_LATE,
                    $pattern === 2 => Attendance::STATUS_HALF_DAY,
                    default => Attendance::STATUS_PRESENT,
                };

                $hasTimes = ! in_array($status, [Attendance::STATUS_ABSENT, Attendance::STATUS_LEAVE], true);

                Attendance::query()->updateOrCreate(
                    ['staff_id' => $member->id, 'date' => $date],
                    [
                        'status' => $status,
                        'check_in' => $hasTimes ? ($status === Attendance::STATUS_LATE ? '09:35' : '09:00') : null,
                        'check_out' => $hasTimes ? ($status === Attendance::STATUS_HALF_DAY ? '13:00' : '17:00') : null,
                        'notes' => $status === Attendance::STATUS_ABSENT ? 'No show' : null,
                    ],
                );
            }

            $periods = [
                [
                    'date' => now()->copy()->subMonthNoOverflow(),
                    'status' => Salary::STATUS_PAID,
                ],
                ['date' => now()->copy(), 'status' => Salary::STATUS_PENDING],
            ];

            foreach ($periods as $period) {
                $basic = (float) $member->salary;
                $allowances = 5000;
                $deductions = 1000;

                Salary::query()->updateOrCreate(
                    [
                        'staff_id' => $member->id,
                        'month' => (int) $period['date']->month,
                        'year' => (int) $period['date']->year,
                    ],
                    [
                        'basic' => $basic,
                        'allowances' => $allowances,
                        'deductions' => $deductions,
                        'net_salary' => $basic + $allowances - $deductions,
                        'status' => $period['status'],
                        'paid_on' => $period['status'] === Salary::STATUS_PAID
                            ? Carbon::parse($period['date'])->endOfMonth()->toDateString()
                            : null,
                        'notes' => 'Monthly payroll',
                    ],
                );
            }
        });
    }
}
