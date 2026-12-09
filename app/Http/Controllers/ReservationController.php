<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreReservationRequest;
use App\Models\Customer;
use App\Models\Reservation;
use Illuminate\Http\RedirectResponse;

class ReservationController extends Controller
{
    public function store(StoreReservationRequest $request): RedirectResponse
    {
        $customer = Customer::query()->firstOrCreate(
            ['email' => $request->validated('email')],
            [
                'name' => $request->validated('guest_name'),
                'phone' => $request->validated('phone'),
            ],
        );

        Reservation::query()->create([
            'customer_id' => $customer->id,
            'guest_name' => $request->validated('guest_name'),
            'email' => $request->validated('email'),
            'phone' => $request->validated('phone'),
            'reservation_date' => $request->validated('reservation_date'),
            'reservation_time' => $request->validated('reservation_time'),
            'guests' => $request->validated('guests'),
            'special_requests' => $request->validated('special_requests'),
            'status' => Reservation::STATUS_PENDING,
        ]);

        return back()->with(
            'success',
            'Thank you! Your reservation request has been received and is pending confirmation.',
        );
    }
}
