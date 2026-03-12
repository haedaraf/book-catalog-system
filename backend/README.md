# BookCatalog — Backend API

Laravel REST API for managing a book catalog: Authors, Publishers, and Books.
Uses JWT authentication, Eloquent ORM, and a consistent JSON response format.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Laravel 11 |
| Auth | JWT (tymon/jwt-auth) |
| Database | MySQL or PostgreSQL |
| ORM | Eloquent |

---

## Project Structure

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AuthController.php      # Login, register, me, logout, refresh
│   │   │   └── V1/
│   │   │       ├── AuthorController.php
│   │   │       ├── BookController.php
│   │   │       └── PublisherController.php
│   │   ├── Middleware/
│   │   │   └── ForceJsonResponse.php
│   │   └── Traits/
│   │       └── ApiResponse.php         # successResponse, errorResponse, paginatedResponse
│   └── Models/
│       ├── Author.php
│       ├── Book.php
│       ├── Publisher.php
│       └── User.php
│
├── config/
│   ├── auth.php                        # JWT guard config
│   ├── database.php
│   └── jwt.php
│
├── database/
│   ├── factories/
│   │   ├── AuthorFactory.php
│   │   ├── BookFactory.php
│   │   ├── PublisherFactory.php
│   │   └── UserFactory.php
│   ├── migrations/
│   │   ├── *_create_users_table.php
│   │   ├── *_create_authors_table.php
│   │   ├── *_create_publishers_table.php
│   │   └── *_create_books_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── UserSeeder.php
│       ├── AuthorSeeder.php
│       ├── PublisherSeeder.php
│       └── BookSeeder.php
│
├── routes/
│   └── api.php                         # All API routes under /api
│
├── tests/
│   ├── Feature/
│   │   ├── Auth/AuthTest.php
│   │   └── V1/
│   │       ├── AuthorApiTest.php
│   │       ├── BookApiTest.php
│   │       └── PublisherApiTest.php
│   └── Unit/
│       └── Models/
│
├── .env.example                        # Environment template
├── Postman_BookCatalog_API.json        # Postman collection
└── README.md
```

---

## API Base URL

```
http://localhost:8000/api
```

---

## Prerequisites

- **PHP** >= 8.2
- **Composer** >= 2
- **MySQL** 8+ or **PostgreSQL** 14+
- **Node.js** (optional, for asset compilation)

---

## Setup & Run Locally

### 1. Install dependencies

```bash
cd backend
composer install
```

### 2. Environment configuration

```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env` and set:

```env
# Database (choose one)
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=book_catalog_system
DB_USERNAME=root
DB_PASSWORD=your_password

# Or for PostgreSQL:
# DB_CONNECTION=pgsql
# DB_PORT=5432
# DB_DATABASE=book_catalog_system
# DB_USERNAME=postgres
# DB_PASSWORD=your_password

# JWT secret (required for auth)
JWT_SECRET=your-secret-key-at-least-32-chars
```

Generate JWT secret:

```bash
php artisan jwt:secret
```

### 3. Create database

Create an empty database (MySQL or PostgreSQL) named `book_catalog_system` (or your chosen name).

### 4. Run migrations

```bash
php artisan migrate
```

### 5. Seed demo data

```bash
php artisan db:seed
```

This creates:
- 1 demo user (`test@bcs.id` / `password`)
- Authors, Publishers, and Books (via factories)

### 6. Start the server

```bash
php artisan serve
```

API available at: **http://localhost:8000**

---

## API Endpoints

### Auth (public)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/login` | Login (email, password) → JWT |
| POST | `/api/v1/auth/register` | Register (name, email, password) → JWT |

### Auth (protected)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/auth/me` | Current user |
| POST | `/api/v1/auth/logout` | Logout (invalidate token) |
| POST | `/api/v1/auth/refresh` | Refresh JWT |

### Authors (protected)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/authors` | List (paginated, filterable, sortable) |
| POST | `/api/v1/authors` | Create |
| GET | `/api/v1/authors/{id}` | Show |
| PUT | `/api/v1/authors/{id}` | Update |
| DELETE | `/api/v1/authors/{id}` | Delete |

### Publishers (protected)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/publishers` | List |
| POST | `/api/v1/publishers` | Create |
| GET | `/api/v1/publishers/{id}` | Show |
| PUT | `/api/v1/publishers/{id}` | Update |
| DELETE | `/api/v1/publishers/{id}` | Delete |

### Books (protected)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/books` | List |
| POST | `/api/v1/books` | Create |
| GET | `/api/v1/books/{id}` | Show |
| PUT | `/api/v1/books/{id}` | Update |
| DELETE | `/api/v1/books/{id}` | Delete |

### Query parameters (list endpoints)

- **Authors**: `name`, `birth_date_from`, `birth_date_to`, `sort_by`, `sort_dir`, `per_page`, `page`
- **Publishers**: `name`, `website`, `sort_by`, `sort_dir`, `per_page`, `page`
- **Books**: `title`, `isbn`, `author_id`, `publisher_id`, `published_year`, `sort_by`, `sort_dir`, `per_page`, `page`

---

## Postman Collection

Import the collection to test the API:

1. Open Postman
2. **Import** → Select `Book Catalog System (BCS) - GITS.ID.postman_collection.json` from the `backend/` folder
3. Set the collection variable `base_url` to `http://localhost:8000/api` (or your API URL)
4. Run **Auth → Login** first to obtain a token
5. The token is stored in the collection variable `token` and used automatically for protected requests

---

## Response Format

**Success (single resource):**
```json
{
  "success": true,
  "message": "Author retrieved successfully",
  "data": { "id": "...", "name": "...", ... }
}
```

**Success (paginated):**
```json
{
  "success": true,
  "message": "Authors retrieved successfully",
  "data": [...],
  "meta": {
    "current_page": 1,
    "per_page": 15,
    "total": 42,
    "last_page": 3,
    "from": 1,
    "to": 15
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": { "name": ["The name field is required."] }
}
```

---

## Authentication

Protected endpoints require the JWT in the header:

```
Authorization: Bearer <access_token>
```

Obtain the token via `POST /api/v1/auth/login` with `{ "email": "...", "password": "..." }`.
