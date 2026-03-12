"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import type { Book } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export function getBookColumns(
  onEdit: (book: Book) => void,
  onDelete: (book: Book) => void,
): ColumnDef<Book>[] {
  return [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => (
        <span className="font-medium max-w-[220px] truncate block">{row.original.title}</span>
      ),
      enableHiding: false,
    },
    {
      id: "author",
      accessorFn: (row) => row.author?.name ?? "",
      header: "Author",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.author?.name ?? "—"}</span>
      ),
    },
    {
      id: "publisher",
      accessorFn: (row) => row.publisher?.name ?? "",
      header: "Publisher",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.publisher?.name ?? "—"}</span>
      ),
    },
    {
      accessorKey: "isbn",
      header: "ISBN",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.isbn ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "published_year",
      header: "Year",
      cell: ({ row }) =>
        row.original.published_year ? (
          <Badge variant="outline">{row.original.published_year}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-muted-foreground hover:text-white"
            onClick={() => onEdit(row.original)}
          >
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Edit</span>
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete</span>
          </Button>
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
    },
  ]
}
