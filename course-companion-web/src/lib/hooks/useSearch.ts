'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchChapters } from '@/lib/api/search'

export function useSearch() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  function handleQueryChange(value: string) {
    setQuery(value)
    clearTimeout((handleQueryChange as { timer?: ReturnType<typeof setTimeout> }).timer)
    ;(handleQueryChange as { timer?: ReturnType<typeof setTimeout> }).timer = setTimeout(() => {
      setDebouncedQuery(value)
    }, 300)
  }

  const { data, isLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => searchChapters(debouncedQuery),
    enabled: debouncedQuery.length > 2,
  })

  return {
    query,
    setQuery: handleQueryChange,
    results: data?.data?.results ?? [],
    isLoading: isLoading && debouncedQuery.length > 2,
  }
}
