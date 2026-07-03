import type { Metadata } from 'next'
import { Sidebar } from '@/components/Sidebar'
import './globals.css'

export const metadata: Metadata = {
  title: 'MediaCore — Mission Control',
  description: 'AI-powered content platform dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <Sidebar />
        <div className="ml-60">
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
            <h1 className="text-[15px] font-semibold text-slate-800">Mission Control</h1>
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-slate-400">MediaCore v0.1.0</span>
            </div>
          </header>
          <main className="p-6">{children}</main>
        </div>
      </body>
    </html>
  )
}
