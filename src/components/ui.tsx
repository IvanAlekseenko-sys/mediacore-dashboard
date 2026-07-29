import { type ReactNode } from 'react'
import Link from 'next/link'
import { getStage, getStageLabel, getStageColor, getStageBgColor, getStageIcon, ALL_STAGES } from '@/lib/lifecycle'

export function StatCard({ label, value, color = 'slate', icon, href }: { label: string; value: string | number; color?: string; icon?: ReactNode; href?: string }) {
  const colors: Record<string, string> = {
    slate: 'text-slate-900',
    green: 'text-emerald-600',
    yellow: 'text-amber-500',
    blue: 'text-indigo-600',
    red: 'text-rose-500',
    purple: 'text-purple-600',
    cyan: 'text-cyan-600',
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
  const stage = getStage(status)
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${stage.bgColor} ${stage.color}`}>
      <span>{stage.icon}</span>
      {stage.label}
    </span>
  )
}

export function LifecycleBadge({ status, pipelineSteps }: { status: string; pipelineSteps?: string[] }) {
  const stage = getStage(status)
  const isDone = pipelineSteps?.includes(stage.key) || (stage.key === 'generated' && pipelineSteps?.some(s => ['qa_passed', 'rendered', 'approved', 'published'].includes(s)))

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${stage.bgColor} ${stage.color} ${isDone ? 'border-emerald-200' : 'border-transparent'}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${isDone ? 'bg-emerald-500' : stage.key === 'failed' || stage.key === 'qa_failed' ? 'bg-rose-500' : 'bg-slate-300'}`} />
      {stage.label}
    </span>
  )
}

export function PipelineProgress({ steps, compact }: { steps?: string[]; compact?: boolean }) {
  const allStages = compact ? [ALL_STAGES[0], ALL_STAGES[5], ALL_STAGES[7]] : ALL_STAGES

  return (
    <div className={`flex items-center gap-1 ${compact ? '' : 'py-2'}`}>
      {allStages.map((stage, i) => {
        const done = steps?.includes(stage.key)
        const failed = stage.key === 'failed' && steps?.includes('failed')
        return (
          <div key={stage.key} className="flex items-center gap-1 flex-1">
            <div
              className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold
                ${done ? 'bg-emerald-500 text-white' : failed ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-400'}`}
              title={stage.label}
            >
              {done ? '✓' : failed ? '✗' : stage.order + 1}
            </div>
            {!compact && <span className={`text-[10px] font-medium ${done ? 'text-emerald-600' : failed ? 'text-rose-600' : 'text-slate-400'}`}>{stage.label}</span>}
            {i < allStages.length - 1 && (
              <div className={`flex-1 h-px mx-1 ${done ? 'bg-emerald-300' : 'bg-slate-200'}`} />
            )}
          </div>
        )
      })}
    </div>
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

export function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">{icon}</div>
      <h3 className="text-[15px] font-semibold text-slate-800 mb-1">{title}</h3>
      {description && <p className="text-[13px] text-slate-500 max-w-sm mb-4">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-400 mb-4">
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <h3 className="text-[15px] font-semibold text-slate-800 mb-1">Something went wrong</h3>
      <p className="text-[13px] text-slate-500 max-w-sm mb-4">{message || 'Failed to load data. Please try again.'}</p>
      {onRetry && (
        <button onClick={onRetry} className="px-4 py-2 text-[13px] font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
          Retry
        </button>
      )}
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

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-slate-200 rounded-lg animate-pulse ${className}`} />
}

export function LoadingCard() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-16" />
    </div>
  )
}

export function LoadingTable({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  )
}

export function SectionHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-[15px] font-semibold text-slate-800">{title}</h2>
        {description && <p className="text-[12px] text-slate-500 mt-0.5">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
