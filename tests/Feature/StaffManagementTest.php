<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Salary;
use App\Models\Staff;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StaffManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(LookupSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    private function admin(): User
    {
        return User::query()->where('email', 'admin@restaurant.test')->firstOrFail();
    }

    private function makeStaff(array $attributes = []): Staff
    {
        static $counter = 0;
        $counter++;

        return Staff::query()->create(array_merge([
            'staff_code' => 'STF-T-'.$counter,
            'name' => 'Staff '.$counter,
            'email' => 'staff'.$counter.'@example.com',
            'phone' => '+92 300 10000'.$counter,
            'designation' => 'Waiter',
            'salary' => 50000,
            'joining_date' => now()->toDateString(),
            'is_active' => true,
        ], $attributes));
    }

    public function test_admin_can_view_and_filter_staff_with_stats(): void
    {
        $this->makeStaff(['name' => 'Ayesha Khan', 'designation' => 'Chef', 'salary' => 100000]);
        $this->makeStaff(['name' => 'Bilal Ahmed', 'designation' => 'Waiter', 'salary' => 50000]);
        $this->makeStaff(['name' => 'Zara Malik', 'designation' => 'Hostess', 'salary' => 30000, 'is_active' => false]);

        $this->actingAs($this->admin())
            ->get('/admin/staff')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Staff/Index')
                ->has('staff.data', 3)
                ->where('stats.total', 3)
                ->where('stats.active', 2)
                ->where('stats.inactive', 1)
                ->where('stats.monthly_payroll', 150000)
                ->where('stats.new_this_month', 3)
            );

        $this->actingAs($this->admin())
            ->get('/admin/staff?search=ayesha')
            ->assertInertia(fn (Assert $page) => $page
                ->has('staff.data', 1)
                ->where('staff.data.0.name', 'Ayesha Khan')
            );

        $this->actingAs($this->admin())
            ->get('/admin/staff?designation=Waiter')
            ->assertInertia(fn (Assert $page) => $page
                ->has('staff.data', 1)
                ->where('staff.data.0.name', 'Bilal Ahmed')
            );

        $this->actingAs($this->admin())
            ->get('/admin/staff?status=inactive')
            ->assertInertia(fn (Assert $page) => $page
                ->has('staff.data', 1)
                ->where('staff.data.0.name', 'Zara Malik')
            );
    }

    public function test_admin_can_create_update_toggle_and_delete_staff(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/staff', [
            'name' => 'New Chef',
            'email' => 'new.chef@example.com',
            'phone' => '1234567',
            'designation' => 'Chef',
            'salary' => 65000,
            'joining_date' => now()->toDateString(),
            'is_active' => true,
        ])->assertSessionHas('success');

        $staff = Staff::query()->where('email', 'new.chef@example.com')->firstOrFail();
        $this->assertStringStartsWith('STF-', $staff->staff_code);

        $this->actingAs($admin)->post(route('admin.staff.update', $staff), [
            'staff_code' => $staff->staff_code,
            'name' => 'Renamed Chef',
            'email' => 'new.chef@example.com',
            'designation' => 'Sous Chef',
            'salary' => 70000,
            'is_active' => true,
        ])->assertSessionHas('success');

        $staff->refresh();
        $this->assertSame('Renamed Chef', $staff->name);
        $this->assertSame('Sous Chef', $staff->designation);
        $this->assertSame('70000.00', $staff->salary);

        $this->actingAs($admin)
            ->patch(route('admin.staff.status', $staff), ['is_active' => false])
            ->assertSessionHas('success');
        $this->assertFalse($staff->refresh()->is_active);

        $this->actingAs($admin)
            ->delete(route('admin.staff.destroy', $staff))
            ->assertRedirect(route('admin.staff.index'));
        $this->assertSoftDeleted($staff);
    }

    public function test_admin_can_record_and_update_attendance(): void
    {
        $staff = $this->makeStaff(['name' => 'Attendance Staff']);
        $date = now()->toDateString();

        $this->actingAs($this->admin())
            ->get('/admin/staff/attendance')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Staff/Attendance/Index')
                ->where('filters.date', $date)
                ->where('stats.active_staff', 1)
                ->where('stats.unmarked', 1)
            );

        $this->actingAs($this->admin())->post('/admin/staff/attendance', [
            'staff_id' => $staff->id,
            'date' => $date,
            'status' => 'present',
            'check_in' => '09:00',
            'check_out' => '17:00',
            'notes' => 'On time',
        ])->assertSessionHas('success');

        $this->assertDatabaseHas('attendances', [
            'staff_id' => $staff->id,
            'date' => $date,
            'status' => 'present',
        ]);

        $this->actingAs($this->admin())->post('/admin/staff/attendance', [
            'staff_id' => $staff->id,
            'date' => $date,
            'status' => 'late',
            'check_in' => '09:40',
            'check_out' => '17:00',
        ])->assertSessionHas('success');

        $this->assertSame(1, Attendance::query()->count());
        $attendance = Attendance::query()->firstOrFail();
        $this->assertSame('late', $attendance->status);

        $this->actingAs($this->admin())->post('/admin/staff/attendance', [
            'staff_id' => $staff->id,
            'date' => $date,
            'status' => 'present',
            'check_in' => '17:00',
            'check_out' => '09:00',
        ])->assertSessionHasErrors('check_out');

        $this->actingAs($this->admin())
            ->get('/admin/staff/attendance?status=late&staff='.$staff->id)
            ->assertInertia(fn (Assert $page) => $page
                ->has('attendances.data', 1)
                ->where('stats.late', 1)
                ->where('stats.unmarked', 0)
            );

        $this->actingAs($this->admin())
            ->delete(route('admin.staff.attendance.destroy', $attendance))
            ->assertSessionHas('success');
        $this->assertDatabaseMissing('attendances', ['id' => $attendance->id]);
    }

    public function test_admin_can_generate_and_manage_payroll(): void
    {
        $first = $this->makeStaff(['name' => 'Payroll One', 'salary' => 50000]);
        $this->makeStaff(['name' => 'Payroll Two', 'salary' => 70000]);
        $inactive = $this->makeStaff(['name' => 'Inactive Staff', 'salary' => 90000, 'is_active' => false]);

        $month = now()->month;
        $year = now()->year;

        $this->actingAs($this->admin())
            ->post('/admin/staff/salaries/generate', ['month' => $month, 'year' => $year])
            ->assertSessionHas('success');

        $this->assertSame(2, Salary::query()->count());
        $this->assertDatabaseMissing('salaries', ['staff_id' => $inactive->id]);

        $this->actingAs($this->admin())
            ->post('/admin/staff/salaries/generate', ['month' => $month, 'year' => $year])
            ->assertSessionHas('success');
        $this->assertSame(2, Salary::query()->count());

        $this->actingAs($this->admin())
            ->get('/admin/staff/salaries')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Staff/Salaries/Index')
                ->has('salaries.data', 2)
                ->where('stats.payroll_total', 120000)
                ->where('stats.pending_total', 120000)
                ->where('stats.payslips', 2)
            );

        $salary = Salary::query()->where('staff_id', $first->id)->firstOrFail();

        $this->actingAs($this->admin())->post(route('admin.staff.salaries.update', $salary), [
            'basic' => 50000,
            'allowances' => 5000,
            'deductions' => 2000,
            'status' => 'paid',
            'paid_on' => '',
            'notes' => 'Paid in cash',
        ])->assertSessionHas('success');

        $salary->refresh();
        $this->assertSame('53000.00', $salary->net_salary);
        $this->assertSame('paid', $salary->status);
        $this->assertNotNull($salary->paid_on);

        $this->actingAs($this->admin())
            ->get('/admin/staff/salaries?status=paid&search=STF-T-')
            ->assertInertia(fn (Assert $page) => $page->has('salaries.data', 1));

        $this->actingAs($this->admin())
            ->delete(route('admin.staff.salaries.destroy', $salary))
            ->assertSessionHas('success');
        $this->assertDatabaseMissing('salaries', ['id' => $salary->id]);
    }

    public function test_staff_management_permissions_are_enforced(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();
        $cashier = User::query()->where('email', 'cashier@restaurant.test')->firstOrFail();
        $manager = User::query()->where('email', 'manager@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/staff')->assertForbidden();
        $this->actingAs($chef)->get('/admin/staff/attendance')->assertForbidden();
        $this->actingAs($chef)->get('/admin/staff/salaries')->assertForbidden();

        $this->actingAs($cashier)->get('/admin/staff')->assertForbidden();

        $this->actingAs($manager)->get('/admin/staff')->assertOk();
        $this->actingAs($manager)->get('/admin/staff/attendance')->assertOk();
        $this->actingAs($manager)->get('/admin/staff/salaries')->assertOk();
    }
}
