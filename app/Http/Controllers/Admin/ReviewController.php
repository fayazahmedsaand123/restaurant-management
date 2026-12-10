<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'status' => $request->string('status')->toString(),
            'rating' => $request->string('rating')->toString(),
        ];

        $reviews = Review::query()
            ->with('customer:id,name')
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('customer_name', 'like', "%{$search}%")
                    ->orWhere('review', 'like', "%{$search}%")))
            ->when($filters['status'], fn ($query, $status) => $query->where('status', $status))
            ->when($filters['rating'], fn ($query, $rating) => $query->where('rating', $rating))
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Review $review) => [
                'id' => $review->id,
                'customer_name' => $review->customer_name,
                'customer' => $review->customer?->name,
                'rating' => $review->rating,
                'review' => $review->review,
                'status' => $review->status,
                'created_at' => $review->created_at?->toDateTimeString(),
            ]);

        return Inertia::render('Admin/Reviews/Index', [
            'reviews' => $reviews,
            'filters' => $filters,
            'stats' => [
                'total' => Review::query()->count(),
                'pending' => Review::query()->where('status', Review::STATUS_PENDING)->count(),
                'approved' => Review::query()->where('status', Review::STATUS_APPROVED)->count(),
                'rejected' => Review::query()->where('status', Review::STATUS_REJECTED)->count(),
                'avg_rating' => round((float) Review::query()->avg('rating'), 1),
            ],
        ]);
    }

    public function updateStatus(Request $request, Review $review): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in([Review::STATUS_PENDING, Review::STATUS_APPROVED, Review::STATUS_REJECTED])],
        ]);

        $review->update(['status' => $data['status']]);

        return back()->with('success', 'Review status updated.');
    }

    public function destroy(Review $review): RedirectResponse
    {
        $review->delete();

        return back()->with('success', 'Review deleted successfully.');
    }
}
