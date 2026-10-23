'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { apiRequest } from '@/lib/api-client'
import { useI18n } from '@/contexts/I18nContext'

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
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
        setTimeout(() => inputRef.current?.focus(), 60)
      } else if (e.key === 'Escape' && open) {
        e.stopPropagation()
        setOpen(false)
        setQuery('')
        setResults([])
        triggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await apiRequest<any>(`/api/search?q=${encodeURIComponent(query)}`)
        setResults(data || [])
        setSelectedIndex(0)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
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
      setSelectedIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex])
    }
  }

  return (
    <>
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setOpen(true)
          setTimeout(() => inputRef.current?.focus(), 60)
        }}
        aria-label={t('common.search')}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex items-center gap-2 px-3 py-1.5 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--accent-cyan-border)] rounded-lg transition-all"
      >
        <svg className="w-4 h-4 text-[var(--accent-cyan)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <span className="hidden sm:inline">{t('common.search')}</span>
        <kbd className="hidden lg:inline font-mono text-[11px] text-[var(--text-muted)] bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded">
          ⌘K
        </kbd>
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4 z-50"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Global Search"
            className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-xl w-full max-w-lg shadow-[var(--shadow-elevated)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
              <svg className="w-5 h-5 text-[var(--accent-cyan)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search projects, content, templates, prompts..."
                className="flex-1 text-[14px] bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
                autoFocus
              />
              {loading && (
                <div className="animate-spin w-4 h-4 border-2 border-[var(--border-default)] border-t-[var(--accent-cyan)] rounded-full" />
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-mono text-[11px] text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded hover:text-[var(--text-primary)]"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
              {results.length === 0 && query.trim() && !loading ? (
                <div className="px-4 py-8 text-center text-[var(--text-secondary)] text-[13px]">
                  No results for &ldquo;{query}&rdquo;
                </div>
              ) : (
                results.map((result, i) => (
                  <button
                    key={`${result.type}-${result.id}`}
                    type="button"
                    onClick={() => handleSelect(result)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      i === selectedIndex
                        ? 'bg-[var(--accent-cyan-soft)] text-[var(--text-primary)]'
                        : 'hover:bg-[var(--bg-surface-2)] text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="text-lg" aria-hidden="true">
                      {typeIcons[result.type] || '📌'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium truncate text-[var(--text-primary)]">
                        {result.title}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)] truncate">
                        {result.subtitle}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                      {result.type}
                    </span>
                  </button>
                ))
              )}
            </div>

            {results.length > 0 && (
              <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[12px] text-[var(--text-muted)] flex gap-4 font-mono">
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
