'use client'

import { useState, createContext, useContext, type ReactNode } from 'react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}
interface ToastContextType {
  toast: (message: string, type?: 'success' | 'error' | 'info') => void
}

const ToastContext = createContext<ToastContextType | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200)
  }

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-[var(--shadow-elevated)] border text-[13px] font-medium animate-fade-in flex items-center gap-2.5 backdrop-blur-md ${
              t.type === 'success'
                ? 'bg-[var(--bg-surface-1)] border-emerald-500/40 text-emerald-300'
                : t.type === 'error'
                ? 'bg-[var(--bg-surface-1)] border-rose-500/40 text-rose-300'
                : 'bg-[var(--bg-surface-1)] border-cyan-500/40 text-cyan-300'
            }`}
          >
            <span aria-hidden="true">
              {t.type === 'success' ? '✓' : t.type === 'error' ? '✗' : 'ℹ'}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) return { toast: () => {} }
  return ctx
}
