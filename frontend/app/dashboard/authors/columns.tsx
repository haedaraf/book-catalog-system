"use client"

import type { ColumnDef } from "@tanstack/react-table"
import { Pencil, Trash2 } from "lucide-react"

import type { Author } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export function getAuthorColumns(
  onEdit: (author: Author) => void,
  onDelete: (author: Author) => void,
): ColumnDef<Author>[] {
  return [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.name}</span>
      ),
      enableHiding: false,
    },
    {
      accessorKey: "bio",
      header: "Bio",
      cell: ({ row }) => (
        <span className="text-muted-foreground max-w-xs truncate block">
          {row.original.bio ?? "—"}
        </span>
      ),
    },
    {
      accessorKey: "birth_date",
      header: "Birth Date",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.birth_date ?? "—"}</span>
      ),
    },
    {
      id: "books_count",
      accessorFn: (row) => row.books_count ?? 0,
      header: () => <div className="text-center">Books</div>,
      cell: ({ row }) => (
        <div className="text-center">
          <Badge variant="secondary">{row.original.books_count ?? 0}</Badge>
        </div>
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
