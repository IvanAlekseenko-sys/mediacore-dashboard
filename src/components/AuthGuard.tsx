'use client'

import { useEffect, type ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { IS_CONFIGURED, IS_AUTH_CONFIGURED } from '@/lib/config'

// TODO: Consolidate IS_CONFIGURED, IS_AUTH_CONFIGURED, and demo mode into a single runtime mode flag.
const PUBLIC_PATHS = ['/login']

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading) return

    if (!IS_CONFIGURED || !IS_AUTH_CONFIGURED) return

    if (!user && !PUBLIC_PATHS.includes(pathname)) {
      router.push('/login')
    }

    if (user && PUBLIC_PATHS.includes(pathname)) {
      router.push('/')
    }
  }, [user, loading, pathname, router])

  if (loading && IS_CONFIGURED) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
        Loading...
      </div>
    )
  }

  return <>{children}</>
}
