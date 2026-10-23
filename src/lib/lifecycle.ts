export interface LifecycleStage {
  key: string
  label: string
  color: string
  bgColor: string
  icon: string
  order: number
}

const STAGES: LifecycleStage[] = [
  {
    key: 'draft',
    label: 'Draft',
    color: 'text-slate-600 dark:text-slate-300',
    bgColor: 'bg-slate-500/10 border border-slate-500/20',
    icon: '○',
    order: 0,
  },
  {
    key: 'generated',
    label: 'Generated',
    color: 'text-sky-700 dark:text-sky-300',
    bgColor: 'bg-sky-500/12 border border-sky-500/25',
    icon: '→',
    order: 1,
  },
  {
    key: 'qa_passed',
    label: 'QA Passed',
    color: 'text-emerald-700 dark:text-emerald-300',
    bgColor: 'bg-emerald-500/12 border border-emerald-500/25',
    icon: '✓',
    order: 2,
  },
  {
    key: 'qa_failed',
    label: 'QA Failed',
    color: 'text-rose-700 dark:text-rose-300',
    bgColor: 'bg-rose-500/12 border border-rose-500/25',
    icon: '✗',
    order: 2,
  },
  {
    key: 'rendered',
    label: 'Rendered',
    color: 'text-violet-700 dark:text-violet-300',
    bgColor: 'bg-violet-500/12 border border-violet-500/25',
    icon: '◆',
    order: 3,
  },
  {
    key: 'approved',
    label: 'Approved',
    color: 'text-blue-700 dark:text-blue-300',
    bgColor: 'bg-blue-500/12 border border-blue-500/25',
    icon: '✓',
    order: 4,
  },
  {
    key: 'scheduled',
    label: 'Scheduled',
    color: 'text-cyan-700 dark:text-cyan-300',
    bgColor: 'bg-cyan-500/12 border border-cyan-500/25',
    icon: '◷',
    order: 5,
  },
  {
    key: 'published',
    label: 'Published',
    color: 'text-emerald-700 dark:text-emerald-300',
    bgColor: 'bg-emerald-500/12 border border-emerald-500/25',
    icon: '✓',
    order: 6,
  },
  {
    key: 'failed',
    label: 'Failed',
    color: 'text-rose-700 dark:text-rose-300',
    bgColor: 'bg-rose-500/12 border border-rose-500/25',
    icon: '✗',
    order: 7,
  },
]

const STAGE_MAP = new Map<string, LifecycleStage>(STAGES.map((s) => [s.key, s]))

const STATUS_ALIASES: Record<string, string> = {
  pending_review: 'generated',
  publishing: 'approved',
  pending: 'scheduled',
  pipeline_complete: 'published',
  rendering: 'rendered',
  qa_passed: 'qa_passed',
  qa_failed: 'qa_failed',
  validation_failed: 'qa_failed',
  rejected: 'qa_failed',
}

export function getStage(status: string): LifecycleStage {
  const resolved = STATUS_ALIASES[status] || status
  return STAGE_MAP.get(resolved) || STAGE_MAP.get('draft')!
}

export function getStageLabel(status: string): string {
  return getStage(status).label
}

export function getStageColor(status: string): string {
  return getStage(status).color
}

export function getStageBgColor(status: string): string {
  return getStage(status).bgColor
}

export function getStageIcon(status: string): string {
  return getStage(status).icon
}

export function getPipelineStages(completedSteps?: string[]): LifecycleStage[] {
  if (!completedSteps || completedSteps.length === 0) {
    return STAGES.filter((s) => s.order <= 1)
  }
  const maxOrder = Math.max(...completedSteps.map((step) => getStage(step).order))
  return STAGES.filter((s) => s.order <= maxOrder + 1)
}

export function isPipelineStep(step: string, completedSteps?: string[]): boolean {
  if (!completedSteps) return false
  return completedSteps.includes(step) || (STATUS_ALIASES[step] !== undefined && completedSteps.includes(STATUS_ALIASES[step]))
}

export const ALL_STAGES = STAGES
