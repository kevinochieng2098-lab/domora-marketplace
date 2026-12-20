<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Models\SellerApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function dashboard(): JsonResponse
    {
        return response()->json([
            'pending_listings' => Listing::where('status', 'pending')->with(['seller:id,name', 'category:id,name'])->latest()->paginate(20),
            'pending_seller_applications' => SellerApplication::where('status', 'pending')->with('user:id,name,email')->latest()->paginate(20),
        ]);
    }

    public function approveListing(Listing $listing): JsonResponse
    {
        $listing->update(['status' => 'active', 'is_verified' => true]);

        return response()->json(['data' => $listing->fresh(), 'message' => 'Listing approved.']);
    }

    public function approveSeller(SellerApplication $seller): JsonResponse
    {
        DB::transaction(function () use ($seller): void {
            $seller->update(['status' => 'approved']);
            $seller->user()->update(['role' => 'seller', 'business_name' => $seller->business_name]);
        });

        return response()->json(['data' => $seller->fresh(), 'message' => 'Seller application approved.']);
    }
}
