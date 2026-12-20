<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SellerApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerApplicationController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'business_name' => ['required', 'string', 'max:160'],
            'phone' => ['required', 'string', 'max:30'],
            'business_description' => ['nullable', 'string', 'max:2000'],
        ]);

        $application = SellerApplication::updateOrCreate(
            ['user_id' => $request->user()->id],
            [...$data, 'status' => 'pending'],
        );

        return response()->json(['data' => $application, 'message' => 'Seller application submitted for review.'], 201);
    }

    public function dashboard(Request $request): JsonResponse
    {
        return response()->json([
            'application' => SellerApplication::where('user_id', $request->user()->id)->first(),
            'listings' => $request->user()->listings()->with('category:id,name')->latest()->paginate(12),
        ]);
    }
}
