import { type ReactNode } from 'react'
import Link from 'next/link'
import { getStage, ALL_STAGES } from '@/lib/lifecycle'

export function StatCard({
  label,
  value,
  color = 'slate',
  icon,
  href,
}: {
  label: string
  value: string | number
  color?: string
  icon?: ReactNode
  href?: string
}) {
  const valueColors: Record<string, string> = {
    slate: 'text-[var(--text-primary)]',
    indigo: 'text-cyan-600 dark:text-cyan-300',
    green: 'text-emerald-600 dark:text-emerald-400',
    yellow: 'text-amber-600 dark:text-amber-400',
    blue: 'text-blue-600 dark:text-blue-400',
    red: 'text-rose-600 dark:text-rose-400',
    purple: 'text-violet-600 dark:text-violet-400',
    cyan: 'text-cyan-600 dark:text-cyan-300',
  }

  const topAccents: Record<string, string> = {
    slate: 'from-slate-400/40 via-slate-400/10 to-transparent',
    indigo: 'from-cyan-400/70 via-blue-500/30 to-transparent',
    green: 'from-emerald-400/70 via-emerald-500/20 to-transparent',
    yellow: 'from-amber-400/70 via-amber-500/20 to-transparent',
    blue: 'from-blue-400/70 via-cyan-500/25 to-transparent',
    red: 'from-rose-400/70 via-rose-500/20 to-transparent',
    purple: 'from-violet-400/70 via-violet-500/25 to-transparent',
    cyan: 'from-cyan-400/70 via-cyan-500/25 to-transparent',
  }

  const content = (
    <div
      className={`relative overflow-hidden bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] p-[var(--density-card-pad)] shadow-[var(--shadow-card)] transition-all duration-200 ${
        href
          ? 'hover:border-[var(--accent-cyan-border)] hover:shadow-[var(--glow-cyan)] hover:-translate-y-0.5 cursor-pointer group'
          : ''
      }`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${
          topAccents[color] || topAccents.slate
        }`}
      />
      <div className="flex items-center justify-between mb-[var(--density-stat-mb)]">
        <span className="text-[13px] font-medium text-[var(--text-secondary)]">{label}</span>
        {icon && (
          <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--accent-cyan-bright)] transition-colors">
            {icon}
          </span>
        )}
      </div>
      <div
        className={`text-[24px] leading-tight font-bold tracking-tight ${
          valueColors[color] || valueColors.slate
        }`}
      >
        {value}
      </div>
    </div>
  )

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] focus-visible:outline-offset-2"
        aria-label={`${label}: ${value}`}
      >
        {content}
      </Link>
    )
  }

  return content
}

export function StatusBadge({ status }: { status: string }) {
  const stage = getStage(status)
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium ${stage.bgColor} ${stage.color}`}
    >
      <span aria-hidden="true">{stage.icon}</span>
      <span>{stage.label}</span>
    </span>
  )
}

export function LifecycleBadge({
  status,
  pipelineSteps,
}: {
  status: string
  pipelineSteps?: string[]
}) {
  const stage = getStage(status)
  const isDone =
    pipelineSteps?.includes(stage.key) ||
    (stage.key === 'generated' &&
      pipelineSteps?.some((s) =>
        ['qa_passed', 'rendered', 'approved', 'published'].includes(s)
      ))

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium ${stage.bgColor} ${stage.color}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isDone
            ? 'bg-emerald-400'
            : stage.key === 'failed' || stage.key === 'qa_failed'
            ? 'bg-rose-400'
            : 'bg-cyan-400'
        }`}
      />
      <span>{stage.label}</span>
    </span>
  )
}

export function PipelineProgress({
  steps,
  compact,
}: {
  steps?: string[]
  compact?: boolean
}) {
  const allStages = compact ? [ALL_STAGES[0], ALL_STAGES[5], ALL_STAGES[7]] : ALL_STAGES

  return (
    <div className={`flex items-center gap-1 ${compact ? '' : 'py-2'}`}>
      {allStages.map((stage, i) => {
        const done = steps?.includes(stage.key)
        const failed = stage.key === 'failed' && steps?.includes('failed')
        return (
          <div key={stage.key} className="flex items-center gap-1.5 flex-1">
            <div
              className={`flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold border transition-colors ${
                done
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : failed
                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-300'
                  : 'bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-muted)]'
              }`}
              title={stage.label}
            >
              {done ? '✓' : failed ? '✗' : stage.order + 1}
            </div>
            {!compact && (
              <span
                className={`text-[12px] font-medium ${
                  done
                    ? 'text-emerald-600 dark:text-emerald-300'
                    : failed
                    ? 'text-rose-600 dark:text-rose-300'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {stage.label}
              </span>
            )}
            {i < allStages.length - 1 && (
              <div
                className={`flex-1 h-px mx-1 ${
                  done ? 'bg-emerald-500/40' : 'bg-[var(--border-subtle)]'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`mc-card bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)] transition-all ${className}`}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`px-[var(--density-card-header-px)] py-[var(--density-card-header-py)] border-b border-[var(--border-subtle)] ${className}`}>
      {children}
    </div>
  )
}

export function CardBody({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`p-[var(--density-card-pad)] ${className}`}>{children}</div>
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-cyan)] mb-4">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
      {description && (
        <p className="text-[13px] text-[var(--text-secondary)] max-w-sm mb-4">{description}</p>
      )}
      {action && <div>{action}</div>}
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center" role="alert">
      <div className="w-14 h-14 rounded-2xl bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] flex items-center justify-center text-[var(--status-danger)] mb-4">
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">
        Something went wrong
      </h3>
      <p className="text-[13px] text-[var(--text-secondary)] max-w-sm mb-4">
        {message || 'Failed to load data. Please try again.'}
      </p>
      {onRetry && (
        <Button onClick={onRetry} variant="primary">
          Retry
        </Button>
      )}
    </div>
  )
}

export function DemoBanner({ message }: { message?: string } = {}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] rounded-xl px-[var(--density-banner-px)] py-[var(--density-banner-py)] flex items-center justify-between gap-3 transition-all"
    >
      <div className="flex items-center gap-3">
        <svg
          className="w-5 h-5 text-[var(--status-warning)] flex-shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
        <div className="text-[13px] text-[var(--text-primary)]">
          <span className="font-semibold text-[var(--status-warning)]">Demo Mode</span> —{' '}
          {message || (
            <>
              showing sample demonstration data. Live operations require{' '}
              <code className="bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded font-mono text-[12px] text-[var(--accent-cyan)]">
                NEXT_PUBLIC_API_URL
              </code>
              .
            </>
          )}
        </div>
      </div>
      <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[var(--bg-surface-2)] text-[var(--status-warning)] border border-[var(--status-warning-border)] flex-shrink-0">
        Sample Data
      </span>
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  className?: string
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const variants = {
    primary:
      'bg-gradient-to-r from-blue-600 to-cyan-600 text-white border border-cyan-400/30 hover:from-blue-500 hover:to-cyan-500 shadow-[var(--glow-blue)]',
    secondary:
      'bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--accent-cyan-border)] hover:bg-[var(--bg-surface-3)]',
    ghost:
      'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]',
  }
  const sizes = {
    sm: 'px-[var(--density-btn-sm-px)] py-[var(--density-btn-sm-py)] text-[12px]',
    md: 'px-[var(--density-btn-md-px)] py-[var(--density-btn-md-py)] text-[13px]',
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-[var(--bg-surface-3)] rounded-lg animate-pulse ${className}`}
    />
  )
}

export function LoadingCard() {
  return (
    <div className="bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] p-[var(--density-card-pad)] space-y-3">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-8 w-16" />
    </div>
  )
}

export function LoadingTable({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="bg-[var(--bg-surface-1)] rounded-xl border border-[var(--border-subtle)] p-4 flex items-center gap-4"
        >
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

export function SectionHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h2 className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)]">
          {title}
        </h2>
        {description && (
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
