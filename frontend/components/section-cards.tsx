"use client"

import { useEffect, useState } from "react"
import { BookOpen, Building2, Users } from "lucide-react"

import api from "@/lib/axios"
import type { Author, Book, PaginatedResponse, Publisher } from "@/types"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface Stats {
  authors: number
  publishers: number
  books: number
}

export function SectionCards() {
  const [stats, setStats]         = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const params = { per_page: 1 }
    Promise.all([
      api.get<PaginatedResponse<Author>>("/v1/authors", { params }),
      api.get<PaginatedResponse<Publisher>>("/v1/publishers", { params }),
      api.get<PaginatedResponse<Book>>("/v1/books", { params }),
    ]).then(([authors, publishers, books]) => {
      setStats({
        authors:    authors.data.meta.total,
        publishers: publishers.data.meta.total,
        books:      books.data.meta.total,
      })
    }).finally(() => setIsLoading(false))
  }, [])

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-3 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Authors</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (stats?.authors ?? 0).toLocaleString()}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Users className="size-3" />
              Authors
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Registered authors <Users className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Total authors in the catalog
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Publishers</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (stats?.publishers ?? 0).toLocaleString()}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <Building2 className="size-3" />
              Publishers
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Registered publishers <Building2 className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Total publishers in the system
          </div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Books</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (stats?.books ?? 0).toLocaleString()}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <BookOpen className="size-3" />
              Books
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            Catalogued books <BookOpen className="size-4" />
          </div>
          <div className="text-muted-foreground">
            Total books in the catalog
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
