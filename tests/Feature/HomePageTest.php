<?php

namespace Tests\Feature;

use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    public function test_homepage_renders_with_database_content(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Home')
            ->has('featuredDishes', 6)
            ->has('categories', 9)
            ->has('offers', 2)
            ->has('gallery', 8)
            ->has('reviews', 4)
            ->where('stats.dishes', 15)
            ->where('settings.restaurant_name', 'Saffron House')
        );
    }

    public function test_guest_can_submit_a_reservation(): void
    {
        $response = $this->post('/reservations', [
            'guest_name' => 'Jane Guest',
            'email' => 'jane@example.com',
            'phone' => '+92 300 1234567',
            'reservation_date' => now()->addDay()->toDateString(),
            'reservation_time' => '19:30',
            'guests' => 4,
            'special_requests' => 'Window seat please',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('reservations', [
            'guest_name' => 'Jane Guest',
            'status' => 'pending',
            'guests' => 4,
        ]);

        $this->assertDatabaseHas('customers', ['email' => 'jane@example.com']);
    }

    public function test_reservation_requires_valid_future_date(): void
    {
        $response = $this->post('/reservations', [
            'guest_name' => 'Jane Guest',
            'email' => 'jane@example.com',
            'phone' => '123',
            'reservation_date' => now()->subDay()->toDateString(),
            'reservation_time' => '19:30',
            'guests' => 4,
        ]);

        $response->assertSessionHasErrors('reservation_date');
        $this->assertDatabaseCount('reservations', 0);
    }

    public function test_contact_form_validates_and_confirms(): void
    {
        $this->post('/contact', [])
            ->assertSessionHasErrors(['name', 'email', 'message']);

        $this->post('/contact', [
            'name' => 'Sam',
            'email' => 'sam@example.com',
            'subject' => 'Booking question',
            'message' => 'Do you have outdoor seating?',
        ])->assertSessionHas('success');
    }
}
