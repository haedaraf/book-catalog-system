"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Building2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import type { PaginationState } from "@tanstack/react-table";

import api from "@/lib/axios";
import type { Publisher, PublisherFilters, PaginatedResponse } from "@/types";
import ConfirmDelete from "@/components/shared/ConfirmDelete";
import Modal from "@/components/shared/Modal";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { PublisherForm, type PublisherFormData } from "./publisher-form";
import { getPublisherColumns } from "./columns";

// ── Types ─────────────────────────────────────────────────────────────────────

type ModalState =
  | { type: "create" }
  | { type: "edit"; publisher: Publisher }
  | { type: "delete"; publisher: Publisher }
  | null;

// ── Page ──────────────────────────────────────────────────────────────────────

export default function PublishersPage() {
  const [data, setData]             = useState<PaginatedResponse<Publisher> | null>(null);
  const [filters, setFilters]       = useState<PublisherFilters>({ per_page: 10, sort_by: "created_at", sort_dir: "desc" });
  const [search, setSearch]         = useState("");
  const [modal, setModal]           = useState<ModalState>(null);
  const [isLoading, setIsLoading]   = useState(true);
  const [isMutating, setIsMutating] = useState(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const load = useCallback(async (f: PublisherFilters) => {
    setIsLoading(true);
    try {
      const { data: res } = await api.get<PaginatedResponse<Publisher>>("/v1/publishers", { params: f });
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

  async function handleCreate(form: PublisherFormData) {
    setIsMutating(true);
    try {
      await api.post("/v1/publishers", form);
      toast.success("Publisher created successfully");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to create publisher");
    } finally { setIsMutating(false); }
  }

  async function handleUpdate(publisher: Publisher, form: PublisherFormData) {
    setIsMutating(true);
    try {
      await api.put(`/v1/publishers/${publisher.id}`, form);
      toast.success("Publisher updated successfully");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to update publisher");
    } finally { setIsMutating(false); }
  }

  async function handleDelete(publisher: Publisher) {
    setIsMutating(true);
    try {
      await api.delete(`/v1/publishers/${publisher.id}`);
      toast.success("Publisher deleted");
      setModal(null); load(filters);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.message ?? "Failed to delete publisher");
    } finally { setIsMutating(false); }
  }

  const columns = useMemo(
    () => getPublisherColumns(
      (publisher) => setModal({ type: "edit", publisher }),
      (publisher) => setModal({ type: "delete", publisher }),
    ),
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Publishers</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage book publishers</p>
        </div>
        <Button onClick={() => setModal({ type: "create" })}>
          <Plus className="mr-2 h-4 w-4" /> Add Publisher
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        isLoading={isLoading}
        emptyState={
          <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <Building2 className="h-10 w-10 opacity-30" />
            <p className="text-sm">No publishers found</p>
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

      {modal?.type === "create" && (
        <Modal title="Add Publisher" onClose={() => setModal(null)}>
          <PublisherForm onSubmit={handleCreate} onClose={() => setModal(null)} isLoading={isMutating} />
        </Modal>
      )}
      {modal?.type === "edit" && (
        <Modal title="Edit Publisher" onClose={() => setModal(null)}>
          <PublisherForm
            initial={{ name: modal.publisher.name, address: modal.publisher.address ?? "", website: modal.publisher.website ?? "" }}
            onSubmit={(form) => handleUpdate(modal.publisher, form)}
            onClose={() => setModal(null)}
            isLoading={isMutating}
          />
        </Modal>
      )}
      {modal?.type === "delete" && (
        <ConfirmDelete
          title="Delete Publisher"
          message={`Delete "${modal.publisher.name}"? This cannot be undone.`}
          onConfirm={() => handleDelete(modal.publisher)}
          onCancel={() => setModal(null)}
          isLoading={isMutating}
        />
      )}
    </div>
  );
}
