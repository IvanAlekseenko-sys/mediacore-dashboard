'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { API_URL } from '@/lib/config'

interface SearchResult {
  type: string
  id: string
  title: string
  subtitle: string
  url: string
}

const typeIcons: Record<string, string> = {
  project: '📁',
  content: '📝',
  template: '📋',
  prompt: '💬',
  asset: '📎',
  schedule: '⏰',
}

export function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
        setTimeout(() => inputRef.current?.focus(), 100)
      }
      if (e.key === 'Escape') {
        setOpen(false)
        setQuery('')
        setResults([])
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API_URL}/api/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setResults(data.data || [])
        setSelectedIndex(0)
      } catch (e) { console.error(e) } finally { setLoading(false) }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  const handleSelect = (result: SearchResult) => {
    router.push(result.url)
    setOpen(false)
    setQuery('')
    setResults([])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(i => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex])
    }
  }

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 100) }}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Search...
        <kbd className="hidden md:inline text-xs bg-gray-200 px-1.5 py-0.5 rounded">⌘K</kbd>
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center pt-[15vh] z-50" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3 border-b">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search projects, content, templates, prompts..."
                className="flex-1 text-sm outline-none"
                autoFocus
              />
              {loading && <div className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full" />}
              <kbd className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded" onClick={() => setOpen(false)}>ESC</kbd>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {results.length === 0 && query.trim() && !loading ? (
                <div className="px-4 py-8 text-center text-gray-500 text-sm">
                  No results for &ldquo;{query}&rdquo;
                </div>
              ) : (
                results.map((result, i) => (
                  <button
                    key={`${result.type}-${result.id}`}
                    onClick={() => handleSelect(result)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 ${i === selectedIndex ? 'bg-blue-50' : ''}`}
                  >
                    <span className="text-lg">{typeIcons[result.type] || '📌'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{result.title}</div>
                      <div className="text-xs text-gray-500 truncate">{result.subtitle}</div>
                    </div>
                    <span className="text-xs text-gray-400 capitalize">{result.type}</span>
                  </button>
                ))
              )}
            </div>

            {results.length > 0 && (
              <div className="px-4 py-2 border-t text-xs text-gray-400 flex gap-4">
                <span>↑↓ Navigate</span>
                <span>↵ Open</span>
                <span>ESC Close</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
