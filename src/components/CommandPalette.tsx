'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { API_URL } from '@/lib/config'
import { cn } from '@/lib/utils'

interface Command { id: string; label: string; icon: string; action: () => void; category: string }

export function CommandPalette() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [brands, setBrands] = useState<any[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(true) } if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) { fetch(`${API_URL}/api/brands`).then((r) => r.json() as Promise<{ data?: any[] }>).then((d) => setBrands(d.data || [])).catch(() => {}) }
  }, [open])

  const commands: Command[] = [
    { id: 'generate', label: 'Generate content...', icon: '✨', category: 'Actions', action: () => { setOpen(false); router.push('/queue') } },
    { id: 'review', label: 'Review queue', icon: '📋', category: 'Actions', action: () => { setOpen(false); router.push('/queue') } },
    { id: 'calendar', label: 'Publishing calendar', icon: '📅', category: 'Actions', action: () => { setOpen(false); router.push('/calendar') } },
    { id: 'new-project', label: 'New project', icon: '➕', category: 'Actions', action: () => { setOpen(false); router.push('/projects/new') } },
    ...brands.map((b) => ({ id: b.id, label: b.name, icon: '◦', category: 'Projects', action: () => { setOpen(false); router.push(`/projects/${b.id}`) } })),
  ]

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
  useEffect(() => { setSelectedIndex(0) }, [query])

  const executeCommand = useCallback((cmd: Command) => { cmd.action() }, [])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIndex((i) => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && filtered[selectedIndex]) { executeCommand(filtered[selectedIndex]) }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, filtered, selectedIndex, executeCommand])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b"><span className="text-gray-400">🔍</span><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a command or search..." className="flex-1 outline-none text-sm" /><kbd className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">Esc</kbd></div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && <div className="text-center text-gray-500 py-8 text-sm">No results found</div>}
          {filtered.map((cmd, i) => (<button key={cmd.id} onClick={() => executeCommand(cmd)} className={cn('w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors text-left', i === selectedIndex ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50')}><span>{cmd.icon}</span><span>{cmd.label}</span><span className="ml-auto text-xs text-gray-400">{cmd.category}</span></button>))}
        </div>
      </div>
    </div>
  )
}
