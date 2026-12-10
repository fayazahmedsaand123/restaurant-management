<?php

namespace Database\Seeders;

use App\Models\BusinessSetting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'restaurant_name', 'value' => 'Saffron House', 'group' => 'general'],
            ['key' => 'tagline', 'value' => 'Modern fine dining, rooted in tradition', 'group' => 'general'],
            ['key' => 'email', 'value' => 'hello@saffronhouse.test', 'group' => 'contact'],
            ['key' => 'phone', 'value' => '+92 300 0000000', 'group' => 'contact'],
            ['key' => 'address', 'value' => '12 Gourmet Avenue, Lahore', 'group' => 'contact'],
            ['key' => 'logo', 'value' => 'assets/images/logo/logo.svg', 'group' => 'general'],
            ['key' => 'currency', 'value' => 'PKR', 'group' => 'general'],
            ['key' => 'currency_symbol', 'value' => 'Rs', 'group' => 'general'],
            ['key' => 'tax_rate', 'value' => '5', 'group' => 'finance'],
            ['key' => 'service_charge', 'value' => '0', 'group' => 'finance'],
            ['key' => 'delivery_charge', 'value' => '150', 'group' => 'finance'],
            ['key' => 'opening_hours', 'value' => 'Mon - Sun, 12:00 PM - 01:00 AM', 'group' => 'general'],
            ['key' => 'invoice_prefix', 'value' => 'INV', 'group' => 'finance'],
            ['key' => 'facebook', 'value' => '#', 'group' => 'social'],
            ['key' => 'instagram', 'value' => '#', 'group' => 'social'],
            ['key' => 'twitter', 'value' => '#', 'group' => 'social'],
            ['key' => 'youtube', 'value' => '#', 'group' => 'social'],
            ['key' => 'google_map', 'value' => '', 'group' => 'contact'],
            ['key' => 'homepage_hero_title', 'value' => 'A Taste Worth Remembering', 'group' => 'homepage'],
            ['key' => 'homepage_hero_subtitle', 'value' => 'Seasonal ingredients, timeless recipes, and a table waiting for you.', 'group' => 'homepage'],
            ['key' => 'about_title', 'value' => 'Our Story', 'group' => 'homepage'],
            ['key' => 'about_text', 'value' => 'Saffron House blends traditional technique with modern creativity. Every plate is crafted from fresh, locally sourced ingredients.', 'group' => 'homepage'],
        ];

        foreach ($settings as $setting) {
            BusinessSetting::query()->updateOrCreate(
                ['key' => $setting['key']],
                ['value' => $setting['value'], 'group' => $setting['group']],
            );
        }
    }
}
