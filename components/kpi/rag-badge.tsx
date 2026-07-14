import { Badge } from '@/components/ui/badge'
import { RAG_LABELS, type RagStatus } from '@/lib/kpi'
import { cn } from '@/lib/utils'

const styles: Record<RagStatus, string> = {
  green: 'bg-success/12 text-success border-success/25',
  amber: 'bg-warning/15 text-warning-foreground border-warning/35',
  red: 'bg-destructive/10 text-destructive border-destructive/25',
}

const dot: Record<RagStatus, string> = {
  green: 'bg-success',
  amber: 'bg-warning',
  red: 'bg-destructive',
}

export function RagBadge({
  status,
  showLabel = false,
  className,
}: {
  status: RagStatus
  showLabel?: boolean
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn('gap-1.5', styles[status], className)}>
      <span className={cn('size-1.5 rounded-full', dot[status])} aria-hidden="true" />
      {showLabel
        ? RAG_LABELS[status]
        : status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}
