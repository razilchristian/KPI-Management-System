import type { LucideIcon } from 'lucide-react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  title,
  value,
  icon: Icon,
  delta,
  deltaLabel,
  deltaPositive,
  className,
}: {
  title: string
  value: string
  icon: LucideIcon
  delta?: string
  deltaLabel?: string
  deltaPositive?: boolean
  className?: string
}) {
  return (
    <Card className={cn('gap-0 py-4', className)}>
      <CardContent className="flex flex-col gap-3 px-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-muted-foreground">{title}</span>
          <div className="flex size-8 items-center justify-center rounded-md bg-accent">
            <Icon className="size-4 text-accent-foreground" aria-hidden="true" />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-2xl font-semibold tabular-nums leading-none">
            {value}
          </span>
          {delta && (
            <span
              className={cn(
                'flex items-center gap-1 text-xs',
                deltaPositive ? 'text-success' : 'text-destructive',
              )}
            >
              {deltaPositive ? (
                <TrendingUp className="size-3" aria-hidden="true" />
              ) : (
                <TrendingDown className="size-3" aria-hidden="true" />
              )}
              {delta}
              {deltaLabel && (
                <span className="text-muted-foreground">{deltaLabel}</span>
              )}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
