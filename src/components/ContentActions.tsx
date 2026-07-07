'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { API_URL } from '@/lib/config'

interface ContentActionsProps {
  contentId: string
  brandId: string
  status: string
  onAction?: () => void
}

export function ContentActions({ contentId, brandId, status, onAction }: ContentActionsProps) {
  const [open, setOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const router = useRouter()

  const approve = async () => {
    await fetch(`${API_URL}/api/content/${contentId}/approve`, { method: 'POST' })
    setOpen(false)
    onAction?.()
  }

  const reject = async () => {
    await fetch(`${API_URL}/api/content/${contentId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Rejected from action menu' })
    })
    setOpen(false)
    onAction?.()
  }

  const deleteContent = async () => {
    await fetch(`${API_URL}/api/content/${contentId}`, { method: 'DELETE' })
    setConfirmDelete(false)
    setOpen(false)
    onAction?.()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1 text-slate-400 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => { setOpen(false); setConfirmDelete(false) }} />
          <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-lg shadow-lg border border-slate-200 z-50 py-1">
            <Link
              href={`/projects/${brandId}/content/${contentId}`}
              onClick={() => setOpen(false)}
              className="block px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50"
            >
              Open
            </Link>
            {status === 'pending_review' && (
              <button
                onClick={() => { approve(); setOpen(false) }}
                className="block w-full text-left px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50"
              >
                Approve
              </button>
            )}
            {status === 'pending_review' && (
              <button
                onClick={() => { reject(); setOpen(false) }}
                className="block w-full text-left px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50"
              >
                Reject
              </button>
            )}
            <Link
              href={`/projects/${brandId}/content/${contentId}`}
              className="block px-3 py-1.5 text-[12px] text-slate-700 hover:bg-slate-50"
            >
              Duplicate
            </Link>
            <div className="border-t border-slate-100 my-1" />
            {confirmDelete ? (
              <div className="px-3 py-2">
                <p className="text-[11px] text-red-600 mb-2">Delete permanently?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => { deleteContent(); setOpen(false) }}
                    className="flex-1 px-2 py-1 text-[11px] bg-red-600 text-white rounded"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="flex-1 px-2 py-1 text-[11px] bg-slate-100 rounded"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="block w-full text-left px-3 py-1.5 text-[12px] text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
