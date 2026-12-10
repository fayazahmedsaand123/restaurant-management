<?php

namespace Tests\Feature;

use App\Models\GalleryImage;
use App\Models\Offer;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OffersGalleryTest extends TestCase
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

    private function makeOffer(array $attributes = []): Offer
    {
        static $counter = 0;
        $counter++;

        return Offer::query()->create(array_merge([
            'name' => 'Offer '.$counter,
            'description' => 'A seasonal promotion.',
            'image' => 'assets/images/food/bbq-ribs.jpg',
            'discount_type' => Offer::TYPE_PERCENTAGE,
            'discount_value' => 15,
            'start_date' => now()->subDays(5)->toDateString(),
            'end_date' => now()->addDays(10)->toDateString(),
            'is_active' => true,
        ], $attributes));
    }

    private function makeGalleryImage(array $attributes = []): GalleryImage
    {
        static $counter = 0;
        $counter++;

        return GalleryImage::query()->create(array_merge([
            'title' => 'Gallery '.$counter,
            'image_path' => 'assets/images/gallery/terrace.jpg',
            'category' => 'restaurant',
            'sort_order' => $counter,
            'is_active' => true,
        ], $attributes));
    }

    public function test_admin_can_view_and_filter_offers_with_stats(): void
    {
        $this->makeOffer(['name' => 'Active Offer']);
        $this->makeOffer([
            'name' => 'Upcoming Offer',
            'start_date' => now()->addDays(5)->toDateString(),
            'end_date' => now()->addDays(20)->toDateString(),
        ]);
        $this->makeOffer([
            'name' => 'Expired Offer',
            'start_date' => now()->subDays(20)->toDateString(),
            'end_date' => now()->subDay()->toDateString(),
        ]);
        $this->makeOffer([
            'name' => 'Inactive Offer',
            'discount_type' => Offer::TYPE_FIXED,
            'discount_value' => 500,
            'is_active' => false,
        ]);

        $this->actingAs($this->admin())
            ->get('/admin/offers')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Content/Offers/Index')
                ->has('offers.data', 4)
                ->where('stats.total', 4)
                ->where('stats.active', 1)
                ->where('stats.upcoming', 1)
                ->where('stats.expired', 1)
            );

        $this->actingAs($this->admin())
            ->get('/admin/offers?status=active')
            ->assertInertia(fn (Assert $page) => $page
                ->has('offers.data', 1)
                ->where('offers.data.0.name', 'Active Offer')
                ->where('offers.data.0.status', 'active')
            );

        $this->actingAs($this->admin())
            ->get('/admin/offers?type=fixed')
            ->assertInertia(fn (Assert $page) => $page
                ->has('offers.data', 1)
                ->where('offers.data.0.name', 'Inactive Offer')
            );

        $this->actingAs($this->admin())
            ->get('/admin/offers?search=Upcoming')
            ->assertInertia(fn (Assert $page) => $page->has('offers.data', 1));
    }

    public function test_admin_can_create_update_and_delete_an_offer(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/offers', [
            'name' => 'New Offer',
            'description' => 'Introductory promotion.',
            'image' => UploadedFile::fake()->image('offer.jpg', 800, 600),
            'discount_type' => Offer::TYPE_PERCENTAGE,
            'discount_value' => 25,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addDays(14)->toDateString(),
            'is_active' => true,
        ])->assertSessionHas('success');

        $offer = Offer::query()->where('name', 'New Offer')->firstOrFail();
        $this->assertStringStartsWith('assets/images/offers/', $offer->image);
        $this->assertFileExists(public_path($offer->image));

        $this->actingAs($admin)->post(route('admin.offers.update', $offer), [
            'name' => 'Updated Offer',
            'description' => 'Updated promotion.',
            'discount_type' => Offer::TYPE_FIXED,
            'discount_value' => 500,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addDays(20)->toDateString(),
            'is_active' => false,
        ])->assertSessionHas('success');

        $offer->refresh();
        $this->assertSame('Updated Offer', $offer->name);
        $this->assertSame(Offer::TYPE_FIXED, $offer->discount_type);
        $this->assertFalse($offer->is_active);
        $this->assertStringStartsWith('assets/images/offers/', $offer->image);

        $path = $offer->image;

        $this->actingAs($admin)
            ->delete(route('admin.offers.destroy', $offer))
            ->assertSessionHas('success');

        $this->assertSoftDeleted($offer);
        $this->assertFileDoesNotExist(public_path($path));
    }

    public function test_offer_validation_rejects_invalid_discounts_and_dates(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/offers', [
            'name' => 'Too Much',
            'image' => UploadedFile::fake()->image('bad-offer.jpg'),
            'discount_type' => Offer::TYPE_PERCENTAGE,
            'discount_value' => 150,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addDays(5)->toDateString(),
        ])->assertSessionHasErrors('discount_value');

        $this->actingAs($admin)->post('/admin/offers', [
            'name' => 'Bad Dates',
            'image' => UploadedFile::fake()->image('bad-dates.jpg'),
            'discount_type' => Offer::TYPE_FIXED,
            'discount_value' => 100,
            'start_date' => now()->addDays(5)->toDateString(),
            'end_date' => now()->toDateString(),
        ])->assertSessionHasErrors('end_date');

        $this->actingAs($admin)->post('/admin/offers', [
            'name' => 'No Image',
            'discount_type' => Offer::TYPE_FIXED,
            'discount_value' => 100,
            'start_date' => now()->toDateString(),
            'end_date' => now()->addDays(5)->toDateString(),
        ])->assertSessionHasErrors('image');
    }

    public function test_public_homepage_only_shows_current_offers(): void
    {
        $this->makeOffer(['name' => 'Visible Offer']);
        $this->makeOffer([
            'name' => 'Old Offer',
            'start_date' => now()->subDays(30)->toDateString(),
            'end_date' => now()->subDays(2)->toDateString(),
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Home')
                ->has('offers', 1)
                ->where('offers.0.name', 'Visible Offer')
            );
    }

    public function test_admin_can_view_and_filter_gallery_images(): void
    {
        $this->makeGalleryImage(['title' => 'Dining Hall', 'category' => 'restaurant']);
        $this->makeGalleryImage(['title' => 'Chef Special', 'category' => 'food']);
        $this->makeGalleryImage(['title' => 'Hidden Photo', 'category' => 'events', 'is_active' => false]);

        $this->actingAs($this->admin())
            ->get('/admin/gallery')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Content/Gallery/Index')
                ->has('images.data', 3)
                ->where('stats.total', 3)
                ->where('stats.active', 2)
                ->where('stats.categories', 3)
            );

        $this->actingAs($this->admin())
            ->get('/admin/gallery?category=food')
            ->assertInertia(fn (Assert $page) => $page
                ->has('images.data', 1)
                ->where('images.data.0.title', 'Chef Special')
            );

        $this->actingAs($this->admin())
            ->get('/admin/gallery?status=inactive')
            ->assertInertia(fn (Assert $page) => $page->has('images.data', 1));

        $this->actingAs($this->admin())
            ->get('/admin/gallery?search=Dining')
            ->assertInertia(fn (Assert $page) => $page->has('images.data', 1));
    }

    public function test_admin_can_upload_update_and_delete_gallery_images(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/gallery', [
            'title' => 'New Upload',
            'image' => UploadedFile::fake()->image('gallery.jpg', 1200, 800),
            'category' => 'interior',
            'sort_order' => 4,
            'is_active' => true,
        ])->assertSessionHas('success');

        $image = GalleryImage::query()->where('title', 'New Upload')->firstOrFail();
        $this->assertStringStartsWith('assets/images/gallery/', $image->image_path);
        $this->assertFileExists(public_path($image->image_path));

        $this->actingAs($admin)->post(route('admin.gallery.update', $image), [
            'title' => 'Updated Upload',
            'category' => 'dining',
            'sort_order' => 1,
            'is_active' => true,
        ])->assertSessionHas('success');

        $image->refresh();
        $this->assertSame('Updated Upload', $image->title);
        $this->assertSame('dining', $image->category);

        $this->actingAs($admin)
            ->patch(route('admin.gallery.status', $image), ['is_active' => false])
            ->assertSessionHas('success');
        $this->assertFalse($image->refresh()->is_active);

        $path = $image->image_path;

        $this->actingAs($admin)
            ->delete(route('admin.gallery.destroy', $image))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('gallery_images', ['id' => $image->id]);
        $this->assertFileDoesNotExist(public_path($path));

        $this->actingAs($admin)
            ->post('/admin/gallery', ['title' => 'No Image'])
            ->assertSessionHasErrors('image');
    }

    public function test_content_management_permissions_are_enforced(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();
        $cashier = User::query()->where('email', 'cashier@restaurant.test')->firstOrFail();
        $manager = User::query()->where('email', 'manager@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/offers')->assertForbidden();
        $this->actingAs($chef)->get('/admin/gallery')->assertForbidden();

        $this->actingAs($cashier)->get('/admin/offers')->assertForbidden();
        $this->actingAs($cashier)->get('/admin/gallery')->assertForbidden();

        $this->actingAs($manager)->get('/admin/offers')->assertOk();
        $this->actingAs($manager)->get('/admin/gallery')->assertOk();
    }
}
