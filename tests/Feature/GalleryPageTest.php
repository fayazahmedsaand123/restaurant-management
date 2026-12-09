<?php

namespace Tests\Feature;

use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GalleryPageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    public function test_gallery_page_renders_with_images_and_categories(): void
    {
        $response = $this->get('/gallery');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Gallery')
            ->has('images', 8)
            ->has('categories', 7)
        );
    }
}
