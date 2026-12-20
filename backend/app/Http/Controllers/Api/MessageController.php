<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $messages = Message::query()
            ->where(fn ($query) => $query
                ->where('sender_id', $request->user()->id)
                ->orWhere('recipient_id', $request->user()->id))
            ->when($request->filled('listing_id'), fn ($query) => $query->where('listing_id', $request->integer('listing_id')))
            ->with(['sender:id,name', 'recipient:id,name', 'listing:id,title'])
            ->latest()
            ->paginate(min(max($request->integer('per_page', 50), 1), 100));

        return response()->json($messages);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'listing_id' => ['required', 'integer', 'exists:listings,id'],
            'recipient_id' => ['required', 'integer', 'exists:users,id'],
            'body' => ['required', 'string', 'max:4000'],
        ]);

        $listing = Listing::query()->where('status', 'active')->findOrFail($data['listing_id']);
        $senderId = $request->user()->id;
        $sellerId = $listing->user_id;
        $recipientId = (int) $data['recipient_id'];

        if ($recipientId === $sellerId) {
            abort_if($senderId === $sellerId, 422, 'Choose a buyer to message.');
        } else {
            abort_unless(
                $senderId === $sellerId && Message::query()
                    ->where('listing_id', $listing->id)
                    ->where('sender_id', $recipientId)
                    ->where('recipient_id', $sellerId)
                    ->exists(),
                403,
                'Sellers can reply only to buyers who have contacted them about this listing.',
            );
        }

        $message = Message::create([
            'listing_id' => $listing->id,
            'sender_id' => $senderId,
            'recipient_id' => $recipientId,
            'body' => $data['body'],
        ]);

        return response()->json([
            'data' => $message->load(['sender:id,name', 'recipient:id,name']),
        ], 201);
    }
}
