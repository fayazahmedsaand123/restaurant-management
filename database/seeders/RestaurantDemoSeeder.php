<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\GalleryImage;
use App\Models\MenuItem;
use App\Models\Offer;
use App\Models\Review;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class RestaurantDemoSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Breakfast', 'image' => 'assets/images/food/breakfast-eggs.jpg'],
            ['name' => 'Starters', 'image' => 'assets/images/food/avocado-bowl.jpg'],
            ['name' => 'Main Courses', 'image' => 'assets/images/food/grilled-steak.jpg'],
            ['name' => 'Burgers', 'image' => 'assets/images/food/double-cheeseburger.jpg'],
            ['name' => 'Pizza', 'image' => 'assets/images/food/margherita-pizza.jpg'],
            ['name' => 'Pasta', 'image' => 'assets/images/food/creamy-penne.jpg'],
            ['name' => 'Seafood', 'image' => 'assets/images/food/grilled-salmon.jpg'],
            ['name' => 'Desserts', 'image' => 'assets/images/food/brownie-sundae.jpg'],
            ['name' => 'Beverages', 'image' => 'assets/images/food/latte-art.jpg'],
        ];

        foreach ($categories as $index => $category) {
            Category::query()->updateOrCreate(
                ['slug' => Str::slug($category['name'])],
                [
                    'name' => $category['name'],
                    'image' => $category['image'],
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ],
            );
        }

        $items = [
            ['Breakfast', 'Farmhouse Breakfast', 'breakfast-eggs.jpg', 'Sunny-side eggs, grilled tomato, and toasted sourdough to start the day right.', 1450, null, 20, 'BRK-01', false],
            ['Starters', 'Garden Avocado Bowl', 'avocado-bowl.jpg', 'Creamy avocado, crisp seasonal vegetables, chickpeas, and a citrus dressing.', 1250, null, 12, 'STR-01', false],
            ['Starters', 'Tofu Power Bowl', 'tofu-salad-bowl.jpg', 'Grilled tofu, sweet corn, greens, and sesame in a light soy-lime glaze.', 1150, null, 14, 'STR-02', false],
            ['Main Courses', 'Grilled Ribeye Steak', 'grilled-steak.jpg', 'Prime ribeye grilled to order, served with golden hand-cut fries.', 3450, 3150, 30, 'MNC-01', true],
            ['Main Courses', 'Smoky BBQ Ribs', 'bbq-ribs.jpg', 'Slow-cooked baby-back ribs glazed in our house barbecue sauce.', 2950, null, 35, 'MNC-02', true],
            ['Seafood', 'Grilled Salmon Fillet', 'grilled-salmon.jpg', 'Atlantic salmon with julienned vegetables and a lemon-butter finish.', 2750, null, 25, 'SEA-01', true],
            ['Seafood', 'Salmon Nigiri Platter', 'salmon-sushi.jpg', 'Fresh salmon nigiri with avocado, sesame, and a soy dipping sauce.', 2650, null, 18, 'SEA-02', false],
            ['Seafood', 'Grilled Seafood Platter', 'grilled-platter.jpg', 'Char-grilled calamari and seafood skewers with a house dip.', 3250, null, 28, 'SEA-03', false],
            ['Burgers', 'Signature Double Burger', 'double-cheeseburger.jpg', 'Two smashed patties, aged cheddar, pickles, and our secret sauce.', 1650, 1499, 18, 'BRG-01', true],
            ['Pizza', 'Margherita Pizza', 'margherita-pizza.jpg', 'Wood-fired dough, San Marzano tomato, and melted mozzarella.', 1750, null, 20, 'PZA-01', true],
            ['Pasta', 'Creamy Beef Penne', 'creamy-penne.jpg', 'Penne tossed with tender beef and sun-dried tomatoes in a cream sauce.', 1850, null, 22, 'PST-01', false],
            ['Pasta', 'Spicy Tomato Penne', 'tomato-penne.jpg', 'Penne in a slow-simmered spicy tomato and basil sauce.', 1650, null, 20, 'PST-02', false],
            ['Desserts', 'Brownie Sundae', 'brownie-sundae.jpg', 'Warm fudge brownie with vanilla ice cream and salted caramel.', 950, null, 10, 'DST-01', true],
            ['Desserts', 'Vanilla Panna Cotta', 'panna-cotta.jpg', 'Silky vanilla panna cotta topped with macerated strawberries.', 850, null, 10, 'DST-02', false],
            ['Beverages', 'Signature Latte', 'latte-art.jpg', 'Double-shot espresso with velvety steamed milk and latte art.', 550, null, 6, 'BEV-01', false],
        ];

        foreach ($items as $item) {
            $category = Category::query()->where('name', $item[0])->firstOrFail();

            MenuItem::query()->updateOrCreate(
                ['sku' => $item[7]],
                [
                    'category_id' => $category->id,
                    'name' => $item[1],
                    'slug' => Str::slug($item[1]),
                    'description' => $item[2],
                    'image' => 'assets/images/food/'.$item[2],
                    'price' => $item[4],
                    'discount_price' => $item[5],
                    'preparation_time' => $item[6],
                    'is_featured' => $item[8],
                    'is_available' => true,
                    'is_active' => true,
                ],
            );
        }

        $gallery = [
            ['restaurant-interior.jpg', 'The Dining Room', 'restaurant'],
            ['elegant-dining.jpg', 'Private Dining', 'dining'],
            ['restaurant-bar.jpg', 'The Bar', 'bar'],
            ['chef-at-work.jpg', 'Chef at Work', 'chefs'],
            ['plated-dish.jpg', 'Plated to Perfection', 'food'],
            ['cafe-ambience.jpg', 'Café Ambience', 'restaurant'],
            ['terrace.jpg', 'Waterfront Terrace', 'exterior'],
            ['guests-dining.jpg', 'Evening Guests', 'events'],
        ];

        foreach ($gallery as $index => $image) {
            GalleryImage::query()->updateOrCreate(
                ['image_path' => 'assets/images/gallery/'.$image[0]],
                [
                    'title' => $image[1],
                    'category' => $image[2],
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ],
            );
        }

        $offers = [
            [
                'name' => 'Weekend Feast',
                'description' => 'Save 15% on all main courses every Friday to Sunday.',
                'image' => 'assets/images/food/bbq-ribs.jpg',
                'discount_type' => 'percentage',
                'discount_value' => 15,
            ],
            [
                'name' => 'Sweet Indulgence',
                'description' => 'Enjoy 20% off our dessert selection before 6 PM.',
                'image' => 'assets/images/food/brownie-sundae.jpg',
                'discount_type' => 'percentage',
                'discount_value' => 20,
            ],
        ];

        foreach ($offers as $offer) {
            Offer::query()->updateOrCreate(
                ['name' => $offer['name']],
                [
                    'description' => $offer['description'],
                    'image' => $offer['image'],
                    'discount_type' => $offer['discount_type'],
                    'discount_value' => $offer['discount_value'],
                    'start_date' => now()->subDays(5)->toDateString(),
                    'end_date' => now()->addDays(30)->toDateString(),
                    'is_active' => true,
                ],
            );
        }

        $reviews = [
            ['Ayesha Khan', 5, 'The ribeye was cooked to perfection and the service was warm and attentive. A new favorite.'],
            ['Daniel Foster', 5, 'Beautiful interiors, thoughtful plating, and a menu that feels both classic and fresh.'],
            ['Hina Malik', 4, 'Loved the seafood platter and the desserts. Will be back for the weekend feast.'],
            ['Omar Siddiqui', 5, 'Booked a table for a family dinner and everything — from starters to coffee — was excellent.'],
        ];

        foreach ($reviews as $review) {
            Review::query()->updateOrCreate(
                ['customer_name' => $review[0]],
                [
                    'rating' => $review[1],
                    'review' => $review[2],
                    'status' => Review::STATUS_APPROVED,
                ],
            );
        }
    }
}
