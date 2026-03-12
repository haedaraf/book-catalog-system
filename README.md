# BookCatalog — Frontend

A Next.js web application for managing a book catalog: Authors, Publishers, and Books.
Built with the [Next.js App Router](https://nextjs.org/docs/app), [shadcn/ui](https://ui.shadcn.com), and [TanStack Table](https://tanstack.com/table).

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| Data Table | TanStack Table v8 |
| HTTP Client | Axios |
| Auth State | React Context API |
| Notifications | Sonner |
| Icons | Lucide React |

---

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx               # Root layout (ThemeProvider, AuthProvider, Toaster)
│   ├── page.tsx                 # Root redirect (→ /dashboard or /login)
│   ├── login/page.tsx           # Login page
│   ├── signup/page.tsx          # Register page
│   └── dashboard/
│       ├── layout.tsx           # Dashboard layout (sidebar, auth guard)
│       ├── page.tsx             # Dashboard home (stats + latest books)
│       ├── authors/
│       │   ├── page.tsx         # Authors CRUD page
│       │   ├── author-form.tsx  # Create/edit form component
│       │   └── columns.tsx      # TanStack Table column definitions
│       ├── books/
│       │   ├── page.tsx         # Books CRUD page
│       │   ├── book-form.tsx    # Create/edit form component
│       │   └── columns.tsx      # TanStack Table column definitions
│       └── publishers/
│           ├── page.tsx         # Publishers CRUD page
│           ├── publisher-form.tsx
│           └── columns.tsx
│
├── components/
│   ├── app-sidebar.tsx          # Main sidebar with navigation
│   ├── nav-main.tsx             # Sidebar nav items with active state
│   ├── nav-user.tsx             # User menu (name, email, logout)
│   ├── section-cards.tsx        # Dashboard stat cards (Authors / Publishers / Books)
│   ├── chart-area-interactive.tsx # Latest books list
│   ├── data-table.tsx           # Generic reusable DataTable<TData>
│   ├── login-form.tsx           # Login form
│   ├── signup-form.tsx          # Register form
│   ├── shared/
│   │   ├── ConfirmDelete.tsx    # Delete confirmation dialog
│   │   ├── FormField.tsx        # Legacy form field helpers
│   │   ├── Modal.tsx            # Generic modal wrapper
│   │   └── Pagination.tsx       # Pagination controls
│   └── ui/                      # shadcn/ui primitives
│
├── context/
│   ├── AuthContext.tsx          # JWT auth state + login/register/logout
│   └── ToastContext.tsx         # Toast helper (thin Sonner wrapper)
│
├── hooks/
│   └── use-mobile.ts            # useIsMobile hook
│
├── lib/
│   ├── auth.ts                  # localStorage helpers (token, user)
│   ├── axios.ts                 # Axios instance with auth interceptor
│   └── utils.ts                 # cn() utility
│
├── types/
│   └── index.ts                 # TypeScript interfaces (User, Book, Author, Publisher…)
│
├── .env.example                 # Environment variable template
└── .env.local                   # Local environment variables (not committed)
```

---

## Prerequisites

- **Node.js** >= 18
- **npm** >= 9 (or yarn / pnpm)
- Backend API running at the URL configured in `.env.local` (see [backend README](../backend/README.md))

---

## Setup & Run Locally

### 1. Install dependencies

```bash
cd frontend
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

> Make sure the backend is running and accessible at this URL before starting the frontend.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production

```bash
npm run build
npm start
```

---

## Authentication Flow

1. Visit `/login` — enter credentials, submit
2. On success, the backend returns a JWT (`access_token`)
3. Token is stored in `localStorage` and mirrored to a cookie for middleware access
4. `/v1/auth/me` is called on every page load to hydrate user data
5. All API requests automatically attach `Authorization: Bearer <token>` via Axios interceptor
6. On 401 response, the session is cleared and the user is redirected to `/login`
7. Logout calls `/v1/auth/logout`, clears local state, and redirects to `/login`

---

## Features

- **Authentication** — Login, Register, auto-redirect, JWT persistence
- **Authors** — List, search, sort, paginate, create, edit, delete
- **Publishers** — List, search, sort, paginate, create, edit, delete
- **Books** — List, filter by author/publisher, sort, paginate, create, edit, delete
- **Dashboard** — Live counts for Authors, Publishers, Books + latest books list
- **DataTable** — Generic `DataTable<TData>` with column visibility toggle, skeleton loading, server-side pagination, and a `toolbar` slot for custom filters
- **Dark mode** — Configured as default via `next-themes`
