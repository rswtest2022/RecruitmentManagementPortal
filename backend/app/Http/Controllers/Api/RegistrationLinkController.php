<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\RegistrationLink;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class RegistrationLinkController extends Controller
{
    public function index(Request $request)
    {
        $query = RegistrationLink::with(['creator', 'candidates']);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('source', 'like', "%{$search}%")
                  ->orWhere('token', 'like', "%{$search}%");
            });
        }
        if ($request->filled('is_active') || $request->has('is_active')) {
            $query->where('is_active', filter_var($request->is_active, FILTER_VALIDATE_BOOLEAN));
        }

        $perPage = $request->get('per_page', 15);
        $links = $query->latest()->paginate($perPage);

        $links->getCollection()->transform(function ($link) {
            $link->full_url = $link->full_url;
            return $link;
        });

        return response()->json([
            'success' => true,
            'data' => $links,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'source' => 'nullable|string|max:255',
            'max_registrations' => 'nullable|integer|min:1',
            'expires_at' => 'nullable|date|after:now',
        ]);

        $link = RegistrationLink::create([
            'token' => Str::random(40),
            'name' => $validated['name'] ?? null,
            'source' => $validated['source'] ?? null,
            'created_by' => $request->user()->id,
            'is_active' => true,
            'max_registrations' => $validated['max_registrations'] ?? null,
            'expires_at' => $validated['expires_at'] ?? null,
        ]);

        ActivityLog::log('create', 'registration_links', "Created registration link {$link->name}", ['link_id' => $link->id]);

        return response()->json([
            'success' => true,
            'message' => 'Registration link created successfully',
            'data' => $link,
        ], 201);
    }

    public function show(RegistrationLink $registrationLink)
    {
        $registrationLink->load(['creator', 'candidates' => function ($q) {
            $q->latest()->limit(10);
        }]);

        return response()->json([
            'success' => true,
            'data' => $registrationLink,
        ]);
    }

    public function update(Request $request, RegistrationLink $registrationLink)
    {
        $validated = $request->validate([
            'name' => 'sometimes|nullable|string|max:255',
            'source' => 'sometimes|nullable|string|max:255',
            'is_active' => 'sometimes|boolean',
            'max_registrations' => 'sometimes|nullable|integer|min:1',
            'expires_at' => 'sometimes|nullable|date',
        ]);

        $registrationLink->update($validated);

        ActivityLog::log('update', 'registration_links', "Updated registration link {$registrationLink->name}", ['link_id' => $registrationLink->id]);

        return response()->json([
            'success' => true,
            'message' => 'Registration link updated successfully',
            'data' => $registrationLink->fresh(),
        ]);
    }

    public function regenerate(RegistrationLink $registrationLink)
    {
        $registrationLink->update(['token' => Str::random(40)]);

        ActivityLog::log('regenerate', 'registration_links', "Regenerated token for link {$registrationLink->name}");

        return response()->json([
            'success' => true,
            'message' => 'Link regenerated successfully',
            'data' => $registrationLink->fresh(),
        ]);
    }

    public function toggleStatus(RegistrationLink $registrationLink)
    {
        $registrationLink->update(['is_active' => !$registrationLink->is_active]);

        ActivityLog::log($registrationLink->is_active ? 'activate' : 'deactivate', 'registration_links', "Link {$registrationLink->name} " . ($registrationLink->is_active ? 'activated' : 'deactivated'));

        return response()->json([
            'success' => true,
            'message' => 'Link status updated successfully',
            'data' => $registrationLink->fresh(),
        ]);
    }

    public function destroy(RegistrationLink $registrationLink)
    {
        $registrationLink->delete();

        ActivityLog::log('delete', 'registration_links', "Deleted registration link {$registrationLink->name}");

        return response()->json([
            'success' => true,
            'message' => 'Registration link deleted successfully',
        ]);
    }
}
