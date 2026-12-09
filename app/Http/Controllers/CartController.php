<?php

namespace App\Http\Controllers;

use App\Models\BusinessSetting;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Public/Cart', [
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
            'taxRate' => (float) BusinessSetting::get('tax_rate', 0),
            'deliveryCharge' => (float) BusinessSetting::get('delivery_charge', 0),
        ]);
    }
}
