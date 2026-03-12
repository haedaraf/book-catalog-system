<?php

namespace App\Http\Controllers\V1;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Publisher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublisherController extends Controller
{
    use ApiResponse;

    /**
     * Display a paginated, filterable, sortable listing of publishers.
     *
     * Query params:
     *   - name (string)     : filter by partial name
     *   - website (string)  : filter by partial website
     *   - sort_by (string)  : name | created_at  (default: created_at)
     *   - sort_dir (string) : asc | desc         (default: desc)
     *   - per_page (int)    : max 100            (default: 15)
     * 
     * @param Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'sort_by'  => 'nullable|in:name,created_at',
            'sort_dir' => 'nullable|in:asc,desc',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);

        $query = Publisher::query();

        if ($request->filled('name')) {
            $query->where('name', $this->likeOperator(), '%' . $request->name . '%');
        }

        if ($request->filled('website')) {
            $query->where('website', $this->likeOperator(), '%' . $request->website . '%');
        }

        $sortBy  = $request->input('sort_by', 'created_at');
        $sortDir = $request->input('sort_dir', 'desc');

        $query->withCount('books')->orderBy($sortBy, $sortDir);

        $publishers = $query->paginate($request->input('per_page', 15));

        return $this->paginatedResponse($publishers, 'Publishers retrieved successfully');
    }

    /**
     * Store a newly created publisher.
     * 
     * @param Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'    => 'required|string|max:255|unique:publishers,name',
            'address' => 'nullable|string|max:500',
            'website' => 'nullable|url|max:255',
        ]);

        $publisher = Publisher::create($validated);

        return $this->successResponse($publisher, 'Publisher created successfully', 201);
    }

    /**
     * Display the specified publisher with their books and authors.
     * 
     * @param Publisher $publisher
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Publisher $publisher): JsonResponse
    {
        $publisher->load('books.author');

        return $this->successResponse($publisher, 'Publisher retrieved successfully');
    }

    /**
     * Update the specified publisher.
     * Supports partial updates (PATCH) via `sometimes` rule.
     * 
     * @param Request $request
     * @param Publisher $publisher
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Publisher $publisher): JsonResponse
    {
        $validated = $request->validate([
            'name'    => 'sometimes|required|string|max:255|unique:publishers,name,' . $publisher->id,
            'address' => 'nullable|string|max:500',
            'website' => 'nullable|url|max:255',
        ]);

        $publisher->update($validated);

        return $this->successResponse($publisher->fresh(), 'Publisher updated successfully');
    }

    /**
     * Remove the specified publisher.
     * 
     * @param Publisher $publisher
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Publisher $publisher): JsonResponse
    {
        $publisher->delete();

        return $this->successResponse(null, 'Publisher deleted successfully');
    }
}
