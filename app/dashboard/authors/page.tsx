"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import type { PaginationState } from "@tanstack/react-table";

import api from "@/lib/axios";
import type { Author, AuthorFilters, PaginatedResponse } from "@/types";
import ConfirmDelete from "@/components/shared/ConfirmDelete";
import Modal from "@/components/shared/Modal";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AuthorForm, type AuthorFormData } from "./author-form";
import { getAuthorColumns } from "./columns";

// ── Types ─────────────────────────────────────────────────────────────────────

type ModalState =
  | { type: "create" }
  | { type: "edit"; author: Author }
  | { type: "delete"; author: Author }
  | null;

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AuthorsPage() {
  const [data, setData]             = useState<PaginatedResponse<Author> | null>(null);
  const [filters, setFilters]       = useState<AuthorFilters>({ per_page: 10, sort_by: "created_at", sort_dir: "desc" });
  const [search, setSearch]         = useState("");
  const [modal, setModal]           = useState<ModalState>(null);
  const [isLoading, setIsLoading]   = useState(true);
  const [isMutating, setIsMutating] = useState(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const load = useCallback(async (f: AuthorFilters) => {
    setIsLoading(true);
    try {
      const { data: res } = await api.get<PaginatedResponse<Author>>("/v1/authors", { params: f });
      setData(res);
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(filters); }, [filters, load]);

  // ── Filter actions ─────────────────────────────────────────────────────────

  function applySearch() {
    setPagination((p) => ({ ...p, pageIndex: 0 }));
    setFilters((f) => ({ ...f, name: search || undefined, page: 1 }));
  }

  function clearSearch() {
    setSearch("");
    setPagination((p) => ({ ...p, pageIndex: 0 }));
    setFilters((f) => ({ ...f, name: undefined, page: 1 }));
  }

  // ── Pagination ─────────────────────────────────────────────────────────────

  function handlePaginationChange(updater: PaginationState | ((prev: PaginationState) => PaginationState)) {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    setPagination(next);
    setFilters((f) => ({ ...f, page: next.pageIndex + 1, per_page: next.pageSize }));
  }

  // ── CRUD ───────────────────────────────────────────────────────────────────

  async function handleCreate(form: AuthorFormData) {
    setIsMutating(true);
    try {
      await api.post("/v1/authors", form);
      toast.success("Author created successfully");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to create author");
    } finally { setIsMutating(false); }
  }

  async function handleUpdate(author: Author, form: AuthorFormData) {
    setIsMutating(true);
    try {
      await api.put(`/v1/authors/${author.id}`, form);
      toast.success("Author updated successfully");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to update author");
    } finally { setIsMutating(false); }
  }

  async function handleDelete(author: Author) {
    setIsMutating(true);
    try {
      await api.delete(`/v1/authors/${author.id}`);
      toast.success("Author deleted");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to delete author");
    } finally { setIsMutating(false); }
  }

  const columns = useMemo(
    () => getAuthorColumns(
      (author) => setModal({ type: "edit", author }),
      (author) => setModal({ type: "delete", author }),
    ),
    [],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Authors</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage book authors</p>
        </div>
        <Button onClick={() => setModal({ type: "create" })}>
          <Plus className="mr-2 h-4 w-4" /> Add Author
        </Button>
      </div>

      {/* DataTable with integrated toolbar */}
      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyState={
          <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <Users className="h-10 w-10 opacity-30" />
            <p className="text-sm">No authors found</p>
          </div>
        }
        toolbar={
          <>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applySearch()}
                placeholder="Search by name…"
                className="h-8 pl-8 text-sm w-44"
              />
            </div>

            <Select
              value={`${filters.sort_by}:${filters.sort_dir}`}
              onValueChange={(v) => {
                const [sort_by, sort_dir] = v.split(":");
                setPagination((p) => ({ ...p, pageIndex: 0 }));
                setFilters((f) => ({ ...f, sort_by, sort_dir, page: 1 }));
              }}
            >
              <SelectTrigger size="sm" className="w-[140px]">
                <SelectValue placeholder="Sort by…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at:desc">Newest first</SelectItem>
                <SelectItem value="created_at:asc">Oldest first</SelectItem>
                <SelectItem value="name:asc">Name A–Z</SelectItem>
                <SelectItem value="name:desc">Name Z–A</SelectItem>
                <SelectItem value="birth_date:asc">Birth date ↑</SelectItem>
                <SelectItem value="birth_date:desc">Birth date ↓</SelectItem>
              </SelectContent>
            </Select>

            <Button size="sm" variant="outline" onClick={applySearch}>
              Search
            </Button>
            {filters.name && (
              <Button size="sm" variant="ghost" onClick={clearSearch}>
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
        <Modal title="Add Author" onClose={() => setModal(null)}>
          <AuthorForm onSubmit={handleCreate} onClose={() => setModal(null)} isLoading={isMutating} />
        </Modal>
      )}
      {modal?.type === "edit" && (
        <Modal title="Edit Author" onClose={() => setModal(null)}>
          <AuthorForm
            initial={{ name: modal.author.name, bio: modal.author.bio ?? "", birth_date: modal.author.birth_date ?? "" }}
            onSubmit={(form) => handleUpdate(modal.author, form)}
            onClose={() => setModal(null)}
            isLoading={isMutating}
          />
        </Modal>
      )}
      {modal?.type === "delete" && (
        <ConfirmDelete
          title="Delete Author"
          message={`Delete "${modal.author.name}"? This cannot be undone.`}
          onConfirm={() => handleDelete(modal.author)}
          onCancel={() => setModal(null)}
          isLoading={isMutating}
        />
      )}
    </div>
  );
}
