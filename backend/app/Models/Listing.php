<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Listing extends Model
{
    protected $fillable = ['user_id', 'category_id', 'listing_type', 'title', 'slug', 'description', 'price', 'old_price', 'location', 'image_url', 'contact_phone', 'status', 'is_verified'];

    protected function casts(): array
    {
        return ['price' => 'decimal:2', 'old_price' => 'decimal:2', 'is_verified' => 'boolean'];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
