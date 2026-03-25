'use client'

import Link from 'next/link'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState } from '@/components/shared/EmptyState'
import { useSearch } from '@/lib/hooks/useSearch'

export default function SearchPage() {
  const { query, setQuery, results, isLoading } = useSearch()

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Search</h1>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chapters by keyword..."
          className="pl-9"
          autoFocus
        />
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && query.length > 2 && results.length === 0 && (
        <EmptyState
          icon={Search}
          title={`No results for "${query}"`}
          description="Try a different search term"
        />
      )}

      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((result) => (
            <Link key={result.chapter_id} href={`/chapters/${result.chapter_id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="py-4">
                  <p className="font-medium text-slate-900 mb-1">{result.chapter_title}</p>
                  <p
                    className="text-sm text-muted-foreground line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: result.snippet }}
                  />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {query.length === 0 && (
        <p className="text-center text-muted-foreground text-sm mt-12">
          Type at least 3 characters to search
        </p>
      )}
    </div>
  )
}
