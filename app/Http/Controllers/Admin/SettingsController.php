<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\BusinessSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    use HandlesImages;

    public function index(): Response
    {
        return Inertia::render('Admin/System/Settings/Index', [
            'settings' => BusinessSetting::query()->pluck('value', 'key'),
            'groups' => $this->groups(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'restaurant_name' => ['required', 'string', 'max:255'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'opening_hours' => ['nullable', 'string', 'max:255'],
            'currency' => ['nullable', 'string', 'max:10'],
            'currency_symbol' => ['nullable', 'string', 'max:10'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'google_map' => ['nullable', 'string', 'max:5000'],
            'tax_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'service_charge' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'delivery_charge' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'invoice_prefix' => ['nullable', 'string', 'max:20'],
            'facebook' => ['nullable', 'string', 'max:255'],
            'instagram' => ['nullable', 'string', 'max:255'],
            'twitter' => ['nullable', 'string', 'max:255'],
            'youtube' => ['nullable', 'string', 'max:255'],
            'homepage_hero_title' => ['nullable', 'string', 'max:255'],
            'homepage_hero_subtitle' => ['nullable', 'string', 'max:500'],
            'about_title' => ['nullable', 'string', 'max:255'],
            'about_text' => ['nullable', 'string', 'max:5000'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        foreach ($this->groups() as $group) {
            foreach ($group['fields'] as $field) {
                $key = $field['key'];

                if ($key === 'logo' || ! array_key_exists($key, $data)) {
                    continue;
                }

                BusinessSetting::set($key, $data[$key], $group['key']);
            }
        }

        if ($request->hasFile('logo')) {
            $path = $this->storeImage(
                $request->file('logo'),
                BusinessSetting::get('logo'),
                'settings',
            );

            BusinessSetting::set('logo', $path, 'general');
        }

        return back()->with('success', 'Business settings updated successfully.');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function groups(): array
    {
        return [
            [
                'key' => 'general',
                'label' => 'General',
                'description' => 'Core identity and locale details shown across the website.',
                'fields' => [
                    [
                        'key' => 'logo',
                        'label' => 'Restaurant Logo',
                        'type' => 'image',
                        'hint' => 'PNG, JPG or WebP. Up to 2 MB.',
                        'span' => 'full',
                    ],
                    [
                        'key' => 'restaurant_name',
                        'label' => 'Restaurant Name',
                        'type' => 'text',
                        'placeholder' => 'Saffron House',
                        'required' => true,
                    ],
                    [
                        'key' => 'tagline',
                        'label' => 'Tagline',
                        'type' => 'text',
                        'placeholder' => 'Modern fine dining, rooted in tradition',
                    ],
                    [
                        'key' => 'opening_hours',
                        'label' => 'Opening Hours',
                        'type' => 'text',
                        'placeholder' => 'Mon - Sun, 12:00 PM - 01:00 AM',
                        'span' => 'full',
                    ],
                    [
                        'key' => 'currency',
                        'label' => 'Currency Code',
                        'type' => 'text',
                        'placeholder' => 'PKR',
                    ],
                    [
                        'key' => 'currency_symbol',
                        'label' => 'Currency Symbol',
                        'type' => 'text',
                        'placeholder' => 'Rs',
                    ],
                ],
            ],
            [
                'key' => 'contact',
                'label' => 'Contact',
                'description' => 'How guests can reach the restaurant or find it online.',
                'fields' => [
                    [
                        'key' => 'email',
                        'label' => 'Email Address',
                        'type' => 'email',
                        'placeholder' => 'hello@saffronhouse.test',
                    ],
                    [
                        'key' => 'phone',
                        'label' => 'Phone Number',
                        'type' => 'text',
                        'placeholder' => '+92 300 0000000',
                    ],
                    [
                        'key' => 'address',
                        'label' => 'Address',
                        'type' => 'text',
                        'placeholder' => '12 Gourmet Avenue, Lahore',
                        'span' => 'full',
                    ],
                    [
                        'key' => 'google_map',
                        'label' => 'Google Maps Embed',
                        'type' => 'textarea',
                        'rows' => 3,
                        'hint' => 'Paste the Google Maps embed URL or iframe markup.',
                        'span' => 'full',
                    ],
                ],
            ],
            [
                'key' => 'finance',
                'label' => 'Finance',
                'description' => 'Charges, tax and invoice defaults used at checkout.',
                'fields' => [
                    [
                        'key' => 'tax_rate',
                        'label' => 'Tax Rate (%)',
                        'type' => 'number',
                        'step' => '0.01',
                        'min' => 0,
                        'max' => 100,
                    ],
                    [
                        'key' => 'service_charge',
                        'label' => 'Service Charge (%)',
                        'type' => 'number',
                        'step' => '0.01',
                        'min' => 0,
                        'max' => 100,
                    ],
                    [
                        'key' => 'delivery_charge',
                        'label' => 'Delivery Charge',
                        'type' => 'number',
                        'step' => '0.01',
                        'min' => 0,
                    ],
                    [
                        'key' => 'invoice_prefix',
                        'label' => 'Invoice Prefix',
                        'type' => 'text',
                        'placeholder' => 'INV',
                    ],
                ],
            ],
            [
                'key' => 'social',
                'label' => 'Social',
                'description' => 'Links displayed in the website header and footer.',
                'fields' => [
                    [
                        'key' => 'facebook',
                        'label' => 'Facebook',
                        'type' => 'text',
                        'placeholder' => 'https://facebook.com/yourpage',
                    ],
                    [
                        'key' => 'instagram',
                        'label' => 'Instagram',
                        'type' => 'text',
                        'placeholder' => 'https://instagram.com/yourpage',
                    ],
                    [
                        'key' => 'twitter',
                        'label' => 'X / Twitter',
                        'type' => 'text',
                        'placeholder' => 'https://x.com/yourpage',
                    ],
                    [
                        'key' => 'youtube',
                        'label' => 'YouTube',
                        'type' => 'text',
                        'placeholder' => 'https://youtube.com/@yourchannel',
                    ],
                ],
            ],
            [
                'key' => 'homepage',
                'label' => 'Homepage',
                'description' => 'Hero and story copy for the public landing page.',
                'fields' => [
                    [
                        'key' => 'homepage_hero_title',
                        'label' => 'Hero Title',
                        'type' => 'text',
                        'placeholder' => 'A Taste Worth Remembering',
                        'span' => 'full',
                    ],
                    [
                        'key' => 'homepage_hero_subtitle',
                        'label' => 'Hero Subtitle',
                        'type' => 'textarea',
                        'rows' => 2,
                        'span' => 'full',
                    ],
                    [
                        'key' => 'about_title',
                        'label' => 'About Title',
                        'type' => 'text',
                        'placeholder' => 'Our Story',
                    ],
                    [
                        'key' => 'about_text',
                        'label' => 'About Text',
                        'type' => 'textarea',
                        'rows' => 5,
                        'span' => 'full',
                    ],
                ],
            ],
        ];
    }
}
