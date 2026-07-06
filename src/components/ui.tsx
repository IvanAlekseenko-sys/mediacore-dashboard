import { type ReactNode } from 'react'
import Link from 'next/link'

export function StatCard({ label, value, color = 'slate', icon, href }: { label: string; value: string | number; color?: string; icon?: ReactNode; href?: string }) {
  const colors: Record<string, string> = {
    slate: 'text-slate-900',
    green: 'text-emerald-600',
    yellow: 'text-amber-500',
    blue: 'text-indigo-600',
    red: 'text-rose-500',
  }

  const content = (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 transition-all ${href ? 'hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5 cursor-pointer' : 'hover:shadow-sm'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[13px] font-medium text-slate-500">{label}</span>
        {icon && <span className="text-slate-400">{icon}</span>}
      </div>
      <div className={`text-2xl font-bold ${colors[color] || colors.slate}`}>{value}</div>
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-xl" role="button" aria-label={`${label}: ${value}`}>
        {content}
      </Link>
    )
  }

  return content
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending_review: 'bg-amber-50 text-amber-700 border border-amber-200',
    approved: 'bg-blue-50 text-blue-700 border border-blue-200',
    published: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    failed: 'bg-rose-50 text-rose-700 border border-rose-200',
    draft: 'bg-slate-50 text-slate-600 border border-slate-200',
    pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  }
  const labels: Record<string, string> = {
    pending_review: 'Pending Review',
    approved: 'Approved',
    published: 'Published',
    failed: 'Failed',
    draft: 'Draft',
    pending: 'Pending',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${styles[status] || styles.draft}`}>
      {labels[status] || status}
    </span>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white rounded-xl border border-slate-200 ${className}`}>{children}</div>
}

export function CardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`px-5 py-3.5 border-b border-slate-100 ${className}`}>{children}</div>
}

export function CardBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`p-5 ${className}`}>{children}</div>
}

export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">{icon}</div>
      <h3 className="text-[15px] font-semibold text-slate-800 mb-1">{title}</h3>
      {description && <p className="text-[13px] text-slate-500 max-w-sm">{description}</p>}
    </div>
  )
}

export function DemoBanner() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
      <svg className="w-5 h-5 text-amber-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
      <div className="text-[13px] text-amber-800">Demo Mode — showing sample data. Set <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[12px]">NEXT_PUBLIC_API_URL</code> for live data.</div>
    </div>
  )
}

export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }: {
  children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost'; size?: 'sm' | 'md'; className?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
    ghost: 'text-slate-600 hover:bg-slate-100',
  }
  const sizes = { sm: 'px-3 py-1.5 text-[12px]', md: 'px-4 py-2 text-[13px]' }
  return (
    <button className={`inline-flex items-center gap-2 font-medium rounded-lg transition-colors ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
