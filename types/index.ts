export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  birth_date: string | null;
  books_count?: number;
  books?: Book[];
}

export interface Publisher {
  id: string;
  name: string;
  address: string | null;
  website: string | null;
  books_count?: number;
  books?: Book[];
}

export interface Book {
  id: string;
  title: string;
  isbn: string | null;
  published_year: number | null;
  description: string | null;
  author_id: string;
  publisher_id: string;
  author?: Author;
  publisher?: Publisher;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number | null;
    to: number | null;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface AuthorFilters {
  name?: string;
  birth_date_from?: string;
  birth_date_to?: string;
  sort_by?: string;
  sort_dir?: string;
  per_page?: number;
  page?: number;
}

export interface PublisherFilters {
  name?: string;
  website?: string;
  sort_by?: string;
  sort_dir?: string;
  per_page?: number;
  page?: number;
}

export interface BookFilters {
  title?: string;
  isbn?: string;
  author_id?: string;
  publisher_id?: string;
  published_year?: number;
  sort_by?: string;
  sort_dir?: string;
  per_page?: number;
  page?: number;
}
