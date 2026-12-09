<?php

namespace App\Http\Controllers;

use App\Models\BusinessSetting;
use App\Models\Order;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function show(Order $order): Response
    {
        $order->load(['items', 'customer']);

        return Inertia::render('Public/OrderConfirmation', [
            'order' => $order,
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }
}
