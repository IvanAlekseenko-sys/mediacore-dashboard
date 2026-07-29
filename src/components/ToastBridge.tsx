'use client'

import { useEffect, type ReactNode } from 'react'
import { useToast } from '@/components/Toast'
import { setToastHandler } from '@/lib/api'

export function ToastBridge({ children }: { children: ReactNode }) {
  const { toast } = useToast()

  useEffect(() => {
    setToastHandler(toast)
  }, [toast])

  return <>{children}</>
}
