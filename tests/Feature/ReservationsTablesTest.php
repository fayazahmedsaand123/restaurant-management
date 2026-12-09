<?php

namespace Tests\Feature;

use App\Models\Reservation;
use App\Models\RestaurantTable;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReservationsTablesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    private function admin(): User
    {
        return User::query()->where('email', 'admin@restaurant.test')->firstOrFail();
    }

    private function makeTable(array $attributes = []): RestaurantTable
    {
        return RestaurantTable::query()->create(array_merge([
            'table_number' => 'T1',
            'name' => 'Window Booth',
            'capacity' => 4,
            'location' => 'Main Hall',
            'status' => RestaurantTable::STATUS_AVAILABLE,
        ], $attributes));
    }

    private function makeReservation(array $attributes = []): Reservation
    {
        return Reservation::query()->create(array_merge([
            'guest_name' => 'Jane Guest',
            'email' => 'jane@example.com',
            'phone' => '+92 300 1234567',
            'reservation_date' => now()->addDay()->toDateString(),
            'reservation_time' => '19:30',
            'guests' => 2,
            'status' => Reservation::STATUS_PENDING,
        ], $attributes));
    }

    public function test_admin_can_view_and_filter_reservations(): void
    {
        $this->makeReservation();
        $this->makeReservation(['guest_name' => 'Bob', 'status' => Reservation::STATUS_APPROVED]);

        $this->actingAs($this->admin())
            ->get('/admin/reservations')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Reservations/Index')
                ->has('reservations.data', 2)
                ->where('stats.total', 2)
                ->where('stats.pending', 1)
            );

        $this->actingAs($this->admin())
            ->get('/admin/reservations?status=approved')
            ->assertInertia(fn (Assert $page) => $page->has('reservations.data', 1));

        $this->actingAs($this->admin())
            ->get('/admin/reservations?search=Bob')
            ->assertInertia(fn (Assert $page) => $page->has('reservations.data', 1));
    }

    public function test_approving_a_reservation_reserves_its_table(): void
    {
        $table = $this->makeTable();
        $reservation = $this->makeReservation(['table_id' => $table->id]);

        $this->actingAs($this->admin())
            ->patch(route('admin.reservations.status', $reservation), ['status' => 'approved'])
            ->assertRedirect();

        $this->assertSame('approved', $reservation->refresh()->status);
        $this->assertSame('reserved', $table->refresh()->status);
    }

    public function test_cancelling_a_reservation_frees_its_table(): void
    {
        $table = $this->makeTable(['status' => RestaurantTable::STATUS_RESERVED]);
        $reservation = $this->makeReservation([
            'table_id' => $table->id,
            'status' => Reservation::STATUS_APPROVED,
        ]);

        $this->actingAs($this->admin())
            ->patch(route('admin.reservations.status', $reservation), ['status' => 'cancelled'])
            ->assertRedirect();

        $this->assertSame('cancelled', $reservation->refresh()->status);
        $this->assertSame('available', $table->refresh()->status);
    }

    public function test_admin_can_assign_a_table(): void
    {
        $table = $this->makeTable(['capacity' => 6]);
        $reservation = $this->makeReservation(['status' => Reservation::STATUS_APPROVED]);

        $this->actingAs($this->admin())
            ->patch(route('admin.reservations.table', $reservation), ['table_id' => $table->id])
            ->assertRedirect();

        $this->assertSame($table->id, $reservation->refresh()->table_id);
        $this->assertSame('reserved', $table->refresh()->status);
    }

    public function test_table_must_fit_the_party_size(): void
    {
        $table = $this->makeTable(['capacity' => 2]);
        $reservation = $this->makeReservation(['guests' => 5]);

        $this->actingAs($this->admin())
            ->patch(route('admin.reservations.table', $reservation), ['table_id' => $table->id])
            ->assertSessionHasErrors('table_id');

        $this->assertNull($reservation->refresh()->table_id);
    }

    public function test_admin_can_delete_a_reservation(): void
    {
        $reservation = $this->makeReservation();

        $this->actingAs($this->admin())
            ->delete(route('admin.reservations.destroy', $reservation))
            ->assertSessionHas('success');

        $this->assertSoftDeleted($reservation);
    }

    public function test_admin_can_view_tables_with_stats(): void
    {
        $this->makeTable(['table_number' => 'T1']);
        $this->makeTable(['table_number' => 'T2', 'status' => RestaurantTable::STATUS_OCCUPIED]);

        $this->actingAs($this->admin())
            ->get('/admin/tables')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Tables/Index')
                ->has('tables', 2)
                ->where('stats.total', 2)
                ->where('stats.available', 1)
                ->where('stats.occupied', 1)
            );
    }

    public function test_admin_can_create_update_and_delete_a_table(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/tables', [
            'table_number' => 'P1',
            'name' => 'Patio',
            'capacity' => 4,
            'location' => 'Terrace',
            'status' => 'available',
        ])->assertRedirect();

        $table = RestaurantTable::query()->where('table_number', 'P1')->firstOrFail();

        $this->actingAs($admin)->post(route('admin.tables.update', $table), [
            'table_number' => 'P1',
            'name' => 'Patio Deluxe',
            'capacity' => 6,
            'location' => 'Terrace',
            'status' => 'available',
        ])->assertRedirect();

        $table->refresh();
        $this->assertSame('Patio Deluxe', $table->name);
        $this->assertSame(6, $table->capacity);

        $this->actingAs($admin)
            ->patch(route('admin.tables.status', $table), ['status' => 'occupied'])
            ->assertRedirect();
        $this->assertSame('occupied', $table->refresh()->status);

        $this->actingAs($admin)
            ->delete(route('admin.tables.destroy', $table))
            ->assertSessionHas('success');
        $this->assertSoftDeleted($table);
    }

    public function test_table_with_upcoming_reservation_cannot_be_deleted(): void
    {
        $table = $this->makeTable();
        $this->makeReservation([
            'table_id' => $table->id,
            'status' => Reservation::STATUS_APPROVED,
        ]);

        $this->actingAs($this->admin())
            ->delete(route('admin.tables.destroy', $table))
            ->assertSessionHas('error');

        $this->assertNotSoftDeleted($table);
    }

    public function test_chef_cannot_manage_reservations_or_tables(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/reservations')->assertForbidden();
        $this->actingAs($chef)->get('/admin/tables')->assertForbidden();
    }
}
