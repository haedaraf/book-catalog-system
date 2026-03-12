<?php

namespace App\Http\Controllers\V1;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Author;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthorController extends Controller
{
    use ApiResponse;

    /**
     * Display a paginated, filterable, sortable listing of authors.
     *
     * Query params:
     *   - name (string)          : filter by partial name
     *   - birth_date_from (date) : filter birth_date >= value
     *   - birth_date_to   (date) : filter birth_date <= value
     *   - sort_by (string)       : name | birth_date | created_at  (default: created_at)
     *   - sort_dir (string)      : asc | desc                      (default: desc)
     *   - per_page (int)         : items per page, max 100         (default: 15)
     * 
     * @param Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'name'            => 'nullable|string|max:255',
            'birth_date_from' => 'nullable|date',
            'birth_date_to'   => 'nullable|date',
            'sort_by'         => 'nullable|in:name,birth_date,created_at',
            'sort_dir'        => 'nullable|in:asc,desc',
            'per_page'        => 'nullable|integer|min:1|max:100',
        ]);

        $query = Author::query();

        if ($request->filled('name')) {
            $query->where('name', $this->likeOperator(), '%' . $request->name . '%');
        }

        if ($request->filled('birth_date_from')) {
            $query->whereDate('birth_date', '>=', $request->birth_date_from);
        }

        if ($request->filled('birth_date_to')) {
            $query->whereDate('birth_date', '<=', $request->birth_date_to);
        }

        $sortBy  = $request->input('sort_by', 'created_at');
        $sortDir = $request->input('sort_dir', 'desc');

        $query->withCount('books')->orderBy($sortBy, $sortDir);

        $authors = $query->paginate($request->input('per_page', 15));

        return $this->paginatedResponse($authors, 'Authors retrieved successfully');
    }

    /**
     * Store a newly created author.
     * 
     * @param Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'       => 'required|string|max:255',
            'bio'        => 'nullable|string',
            'birth_date' => 'nullable|date|before:today',
        ]);

        $author = Author::create($validated);

        return $this->successResponse($author, 'Author created successfully', 201);
    }

    /**
     * Display the specified author with their books.
     * 
     * @param Author $author
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Author $author): JsonResponse
    {
        $author->load('books.publisher');

        return $this->successResponse($author, 'Author retrieved successfully');
    }

    /**
     * Update the specified author.
     * Supports partial updates (PATCH) via `sometimes` rule.
     * 
     * @param Request $request
     * @param Author $author
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Author $author): JsonResponse
    {
        $validated = $request->validate([
            'name'       => 'sometimes|required|string|max:255',
            'bio'        => 'nullable|string',
            'birth_date' => 'nullable|date|before:today',
        ]);

        $author->update($validated);

        return $this->successResponse($author->fresh(), 'Author updated successfully');
    }

    /**
     * Remove the specified author.
     * 
     * @param Author $author
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Author $author): JsonResponse
    {
        $author->delete();

        return $this->successResponse(null, 'Author deleted successfully');
    }
}
