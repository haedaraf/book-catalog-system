<?php

namespace App\Http\Controllers\V1;

use App\Http\Controllers\Controller;
use App\Http\Traits\ApiResponse;
use App\Models\Book;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookController extends Controller
{
    use ApiResponse;

    /**
     * Display a paginated, filterable, sortable listing of books.
     *
     * Query params:
     *   - title          (string)  : partial title match
     *   - isbn           (string)  : exact ISBN match
     *   - author_id      (uuid)    : filter by author
     *   - publisher_id   (uuid)    : filter by publisher
     *   - published_year (integer) : exact year match
     *   - sort_by        (string)  : title | published_year | created_at  (default: created_at)
     *   - sort_dir       (string)  : asc | desc                           (default: desc)
     *   - per_page       (int)     : max 100                              (default: 15)
     * 
     * @param Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'author_id'      => 'nullable|uuid',
            'publisher_id'   => 'nullable|uuid',
            'published_year' => 'nullable|integer|digits:4',
            'sort_by'        => 'nullable|in:title,published_year,created_at',
            'sort_dir'       => 'nullable|in:asc,desc',
            'per_page'       => 'nullable|integer|min:1|max:100',
        ]);

        $query = Book::with(['author', 'publisher']);

        if ($request->filled('title')) {
            $query->where('title', $this->likeOperator(), '%' . $request->title . '%');
        }

        if ($request->filled('isbn')) {
            $query->where('isbn', $request->isbn);
        }

        if ($request->filled('author_id')) {
            $query->where('author_id', $request->author_id);
        }

        if ($request->filled('publisher_id')) {
            $query->where('publisher_id', $request->publisher_id);
        }

        if ($request->filled('published_year')) {
            $query->where('published_year', $request->published_year);
        }

        $sortBy  = $request->input('sort_by', 'created_at');
        $sortDir = $request->input('sort_dir', 'desc');

        $query->orderBy($sortBy, $sortDir);

        $books = $query->paginate($request->input('per_page', 15));

        return $this->paginatedResponse($books, 'Books retrieved successfully');
    }

    /**
     * Store a newly created book.
     * 
     * @param Request $request
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'          => 'required|string|max:255',
            'isbn'           => 'nullable|string|max:20|unique:books,isbn',
            'published_year' => 'nullable|integer|min:1000|max:' . date('Y'),
            'description'    => 'nullable|string',
            'author_id'      => 'required|uuid|exists:authors,id',
            'publisher_id'   => 'required|uuid|exists:publishers,id',
        ]);

        $book = Book::create($validated);
        $book->load(['author', 'publisher']);

        return $this->successResponse($book, 'Book created successfully', 201);
    }

    /**
     * Display the specified book with its author and publisher.
     * 
     * @param string $id
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(Book $book): JsonResponse
    {
        $book->load(['author', 'publisher']);

        return $this->successResponse($book, 'Book retrieved successfully');
    }

    /**
     * Update the specified book.
     * Supports partial updates (PATCH) via `sometimes` rule.
     * ISBN uniqueness check ignores the current record.
     * 
     * @param Request $request
     * @param Book $book
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, Book $book): JsonResponse
    {
        $validated = $request->validate([
            'title'          => 'sometimes|required|string|max:255',
            'isbn'           => 'nullable|string|max:20|unique:books,isbn,' . $book->id,
            'published_year' => 'nullable|integer|min:1000|max:' . date('Y'),
            'description'    => 'nullable|string',
            'author_id'      => 'sometimes|required|uuid|exists:authors,id',
            'publisher_id'   => 'sometimes|required|uuid|exists:publishers,id',
        ]);

        $book->update($validated);
        $book->load(['author', 'publisher']);

        return $this->successResponse($book, 'Book updated successfully');
    }

    /**
     * Remove the specified book.
     * 
     * @param Book $book
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(Book $book): JsonResponse
    {
        $book->delete();

        return $this->successResponse(null, 'Book deleted successfully');
    }
}
