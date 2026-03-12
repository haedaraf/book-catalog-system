"use client"

import * as React from "react"
import Link from "next/link"
import { BookOpen } from "lucide-react"

import api from "@/lib/axios"
import type { Book, PaginatedResponse } from "@/types"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

export function ChartAreaInteractive() {
  const [books, setBooks]         = React.useState<Book[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [limit, setLimit]         = React.useState("10")

  React.useEffect(() => {
    setIsLoading(true)
    api
      .get<PaginatedResponse<Book>>("/v1/books", {
        params: { per_page: Number(limit), sort_by: "created_at", sort_dir: "desc" },
      })
      .then(({ data }) => setBooks(data.data))
      .finally(() => setIsLoading(false))
  }, [limit])

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Latest Books</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Most recently added books and their authors
          </span>
          <span className="@[540px]/card:hidden">Recently added</span>
        </CardDescription>
        <CardAction>
          <Select value={limit} onValueChange={setLimit}>
            <SelectTrigger
              className="flex w-32 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate"
              size="sm"
              aria-label="Number of books"
            >
              <SelectValue placeholder="Show 10" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="5"  className="rounded-lg">Show 5</SelectItem>
              <SelectItem value="10" className="rounded-lg">Show 10</SelectItem>
              <SelectItem value="20" className="rounded-lg">Show 20</SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>

      <CardContent className="px-2 pb-4 sm:px-6">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: Number(limit) > 5 ? 5 : Number(limit) }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                <Skeleton className="size-8 rounded-md shrink-0" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-3/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
            <BookOpen className="size-8 opacity-30" />
            <p className="text-sm">No books found</p>
          </div>
        ) : (
          <ul className="flex flex-col divide-y">
            {books.map((book) => (
              <li key={book.id} className="flex items-center gap-3 py-3">
                {/* Icon */}
                <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <BookOpen className="size-4" />
                </div>

                {/* Title + author */}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium leading-snug">
                    {book.title}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {book.author?.name ?? "Unknown author"}
                    {book.publisher?.name ? ` · ${book.publisher.name}` : ""}
                  </span>
                </div>

                {/* Year badge */}
                {book.published_year ? (
                  <Badge variant="outline" className="shrink-0 text-xs">
                    {book.published_year}
                  </Badge>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {/* Footer link */}
        <div className="mt-4 text-right">
          <Link
            href="/dashboard/books"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            View all books →
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
