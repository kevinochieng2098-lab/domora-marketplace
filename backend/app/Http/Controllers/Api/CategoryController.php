<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryController extends Controller
{
    public function index(): JsonResource
    {
        return JsonResource::collection(Category::query()->withCount(['listings' => fn ($query) => $query->where('status', 'active')])->orderBy('name')->get());
    }
}
