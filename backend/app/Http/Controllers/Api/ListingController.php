<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ListingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $listings = Listing::query()
            ->where('status', 'active')
            ->with(['category:id,name,slug', 'seller:id,name,business_name'])
            ->when($request->filled('category'), fn ($query) => $query->whereHas('category', fn ($categories) => $categories->where('slug', $request->string('category')->toString())))
            ->when($request->filled('type'), fn ($query) => $query->where('listing_type', $request->string('type')))
            ->when($request->filled('q'), fn ($query) => $query->where(function ($search) use ($request): void {
                $term = '%'.$request->string('q').'%';
                $search->where('title', 'like', $term)->orWhere('description', 'like', $term)->orWhere('location', 'like', $term);
            }))
            ->latest()
            ->paginate(min(max($request->integer('per_page', 12), 1), 48));

        return response()->json($listings);
    }

    public function show(Listing $listing): JsonResponse
    {
        abort_unless($listing->status === 'active', 404);

        return response()->json($listing->load(['category:id,name,slug', 'seller:id,name,business_name']));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:5000'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'listing_type' => ['required', Rule::in(['product', 'classified', 'service'])],
            'price' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'old_price' => ['nullable', 'numeric', 'gt:price', 'max:999999999'],
            'location' => ['required', 'string', 'max:160'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'contact_phone' => ['nullable', 'string', 'max:30'],
        ]);

        $listing = $request->user()->listings()->create([
            ...$data,
            'slug' => Str::slug($data['title']).'-'.Str::lower(Str::random(6)),
            'status' => 'pending',
        ]);

        return response()->json(['data' => $listing, 'message' => 'Listing submitted for review.'], 201);
    }

    public function update(Request $request, Listing $listing): JsonResponse
    {
        abort_unless($listing->user_id === $request->user()->id || $request->user()->role === 'admin', 403);

        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:160'],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'listing_type' => ['sometimes', 'required', Rule::in(['product', 'classified', 'service'])],
            'price' => ['sometimes', 'required', 'numeric', 'min:0', 'max:999999999'],
            'old_price' => ['sometimes', 'nullable', 'numeric', 'gt:price', 'max:999999999'],
            'location' => ['sometimes', 'required', 'string', 'max:160'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:2048'],
            'contact_phone' => ['sometimes', 'nullable', 'string', 'max:30'],
        ]);

        $listing->update($data);
        $listing->update(['status' => 'pending']);

        return response()->json(['data' => $listing->fresh(), 'message' => 'Updated listing returned to review.']);
    }
}
