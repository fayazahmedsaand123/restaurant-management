<?php

namespace Tests\Feature;

use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MenuPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    public function test_menu_page_renders_with_paginated_dishes(): void
    {
        $response = $this->get('/menu');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Menu')
            ->has('categories', 9)
            ->has('items.data', 9)
            ->where('items.total', 15)
            ->where('filters.search', '')
            ->where('filters.category', '')
        );
    }

    public function test_menu_can_be_searched(): void
    {
        $response = $this->get('/menu?search=burger');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Menu')
            ->has('items.data', 1)
            ->where('items.data.0.name', 'Signature Double Burger')
            ->where('filters.search', 'burger')
        );
    }

    public function test_menu_can_be_filtered_by_category(): void
    {
        $response = $this->get('/menu?category=seafood');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Menu')
            ->has('items.data', 3)
            ->where('filters.category', 'seafood')
        );
    }

    public function test_food_details_page_shows_dish_and_related(): void
    {
        $response = $this->get('/menu/grilled-ribeye-steak');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/FoodDetails')
            ->where('item.name', 'Grilled Ribeye Steak')
            ->where('item.category.slug', 'main-courses')
            ->has('related')
        );
    }

    public function test_unknown_dish_returns_not_found(): void
    {
        $this->get('/menu/does-not-exist')->assertNotFound();
    }
}
