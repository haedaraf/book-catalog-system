"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, BookOpen } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import type { PaginationState } from "@tanstack/react-table";

import api from "@/lib/axios";
import type { Author, Book, BookFilters, PaginatedResponse, Publisher } from "@/types";
import ConfirmDelete from "@/components/shared/ConfirmDelete";
import Modal from "@/components/shared/Modal";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { BookForm, type BookFormData } from "./book-form";
import { getBookColumns } from "./columns";

// ── Types ────────────────────────────────────────────────────────────────────

type ModalState =
  | { type: "create" }
  | { type: "edit"; book: Book }
  | { type: "delete"; book: Book }
  | null;

// ── Page ─────────────────────────────────────────────────────────────────────

export default function BooksPage() {
  const [data, setData]                         = useState<PaginatedResponse<Book> | null>(null);
  const [authors, setAuthors]                   = useState<Author[]>([]);
  const [publishers, setPublishers]             = useState<Publisher[]>([]);
  const [filters, setFilters]                   = useState<BookFilters>({ per_page: 10, sort_by: "created_at", sort_dir: "desc" });
  const [titleSearch, setTitleSearch]           = useState("");
  const [filterAuthor, setFilterAuthor]         = useState("");
  const [filterPublisher, setFilterPublisher]   = useState("");
  const [modal, setModal]                       = useState<ModalState>(null);
  const [isLoading, setIsLoading]               = useState(true);
  const [isMutating, setIsMutating]             = useState(false);

  // Sync TanStack pagination state with server-side filters
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: (filters.page ?? 1) - 1,
    pageSize:  filters.per_page ?? 10,
  });

  // Load authors & publishers once for filter dropdowns and form selects
  useEffect(() => {
    api.get<PaginatedResponse<Author>>("/v1/authors", { params: { per_page: 100, sort_by: "name", sort_dir: "asc" } })
      .then(({ data }) => setAuthors(data.data));
    api.get<PaginatedResponse<Publisher>>("/v1/publishers", { params: { per_page: 100, sort_by: "name", sort_dir: "asc" } })
      .then(({ data }) => setPublishers(data.data));
  }, []);

  const load = useCallback(async (f: BookFilters) => {
    setIsLoading(true);
    try {
      const { data: res } = await api.get<PaginatedResponse<Book>>("/v1/books", { params: f });
      setData(res);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(filters); }, [filters, load]);

  // ── Filter actions ─────────────────────────────────────────────────────────

  function applyFilters() {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
    setFilters((f) => ({
      ...f,
      title:        titleSearch    || undefined,
      author_id:    filterAuthor   || undefined,
      publisher_id: filterPublisher || undefined,
      page: 1,
    }));
  }

  function clearFilters() {
    setTitleSearch(""); setFilterAuthor(""); setFilterPublisher("");
    setPagination({ pageIndex: 0, pageSize: filters.per_page ?? 10 });
    setFilters({ per_page: filters.per_page ?? 10, sort_by: "created_at", sort_dir: "desc" });
  }

  // ── Pagination change from DataTable ───────────────────────────────────────

  function handlePaginationChange(updater: PaginationState | ((prev: PaginationState) => PaginationState)) {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    setPagination(next);
    setFilters((f) => ({
      ...f,
      page:     next.pageIndex + 1,
      per_page: next.pageSize,
    }));
  }

  // ── CRUD handlers ──────────────────────────────────────────────────────────

  async function handleCreate(form: BookFormData) {
    setIsMutating(true);
    try {
      await api.post("/v1/books", { ...form, published_year: form.published_year ? parseInt(form.published_year) : null });
      toast.success("Book created successfully");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to create book");
    } finally { setIsMutating(false); }
  }

  async function handleUpdate(book: Book, form: BookFormData) {
    setIsMutating(true);
    try {
      await api.put(`/v1/books/${book.id}`, { ...form, published_year: form.published_year ? parseInt(form.published_year) : null });
      toast.success("Book updated successfully");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to update book");
    } finally { setIsMutating(false); }
  }

  async function handleDelete(book: Book) {
    setIsMutating(true);
    try {
      await api.delete(`/v1/books/${book.id}`);
      toast.success("Book deleted");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to delete book");
    } finally { setIsMutating(false); }
  }

  function bookToForm(b: Book): BookFormData {
    return {
      title:          b.title,
      isbn:           b.isbn            ?? "",
      published_year: b.published_year?.toString() ?? "",
      description:    b.description     ?? "",
      author_id:      b.author_id,
      publisher_id:   b.publisher_id,
    };
  }

  // ── Columns (memoised so references stay stable between renders) ───────────

  const columns = useMemo(
    () => getBookColumns(
      (book) => setModal({ type: "edit", book }),
      (book) => setModal({ type: "delete", book }),
    ),
    [],
  );

  const hasFilters = !!(filters.title || filters.author_id || filters.publisher_id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Books</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage book catalog</p>
        </div>
        <Button onClick={() => setModal({ type: "create" })}>
          <Plus className="mr-2 h-4 w-4" /> Add Book
        </Button>
      </div>

      {/* DataTable with integrated toolbar */}
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyState={
          <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <BookOpen className="h-10 w-10 opacity-30" />
            <p className="text-sm">No books found</p>
          </div>
        }
        toolbar={
          <>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={titleSearch}
                onChange={(e) => setTitleSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                placeholder="Search by title…"
                className="h-8 pl-8 text-sm w-44"
              />
            </div>

            <Select value={filterAuthor || "__all__"} onValueChange={(v) => setFilterAuthor(v === "__all__" ? "" : v)}>
              <SelectTrigger size="sm" className="w-[140px]">
                <SelectValue placeholder="All Authors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All Authors</SelectItem>
                {authors.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={filterPublisher || "__all__"} onValueChange={(v) => setFilterPublisher(v === "__all__" ? "" : v)}>
              <SelectTrigger size="sm" className="w-[140px]">
                <SelectValue placeholder="All Publishers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All Publishers</SelectItem>
                {publishers.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select
              value={`${filters.sort_by}:${filters.sort_dir}`}
              onValueChange={(v) => {
                const [sort_by, sort_dir] = v.split(":");
                setFilters((f) => ({ ...f, sort_by, sort_dir, page: 1 }));
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
            >
              <SelectTrigger size="sm" className="w-[140px]">
                <SelectValue placeholder="Sort by…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at:desc">Newest first</SelectItem>
                <SelectItem value="created_at:asc">Oldest first</SelectItem>
                <SelectItem value="title:asc">Title A–Z</SelectItem>
                <SelectItem value="title:desc">Title Z–A</SelectItem>
                <SelectItem value="published_year:desc">Year ↓</SelectItem>
                <SelectItem value="published_year:asc">Year ↑</SelectItem>
              </SelectContent>
            </Select>

            <Button size="sm" variant="outline" onClick={applyFilters}>
              Search
            </Button>
            {hasFilters && (
              <Button size="sm" variant="ghost" onClick={clearFilters}>
                Clear
              </Button>
            )}
          </>
        }
        manualPagination
        pageCount={data?.meta.last_page ?? 1}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
      />

      {/* Modals */}
      {modal?.type === "create" && (
        <Modal title="Add Book" onClose={() => setModal(null)} maxWidth="sm:max-w-xl">
          <BookForm onSubmit={handleCreate} onClose={() => setModal(null)} isLoading={isMutating} authors={authors} publishers={publishers} />
        </Modal>
      )}
      {modal?.type === "edit" && (
        <Modal title="Edit Book" onClose={() => setModal(null)} maxWidth="sm:max-w-xl">
          <BookForm initial={bookToForm(modal.book)} onSubmit={(f) => handleUpdate(modal.book, f)} onClose={() => setModal(null)} isLoading={isMutating} authors={authors} publishers={publishers} />
        </Modal>
      )}
      {modal?.type === "delete" && (
        <ConfirmDelete
          title="Delete Book"
          message={`Delete "${modal.book.title}"? This cannot be undone.`}
          onConfirm={() => handleDelete(modal.book)}
          onCancel={() => setModal(null)}
          isLoading={isMutating}
        />
      )}
    </div>
  );
}
