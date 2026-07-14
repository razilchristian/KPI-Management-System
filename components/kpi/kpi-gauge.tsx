'use client'

import { getRagStatus } from '@/lib/kpi'
import { cn } from '@/lib/utils'

const RAG_COLOR: Record<string, string> = {
  green: 'var(--color-success)',
  amber: 'var(--color-warning)',
  red: 'var(--color-destructive)',
}

export function KpiGauge({
  score,
  size = 180,
  label = 'Overall KPI Score',
  className,
}: {
  score: number
  size?: number
  label?: string
  className?: string
}) {
  const rag = getRagStatus(score)
  const stroke = size * 0.075
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  // 270 degree arc gauge
  const arcFraction = 0.75
  const arcLength = circumference * arcFraction
  const filled = arcLength * (score / 10)

  return (
    <div
      className={cn('relative flex items-center justify-center', className)}
      role="img"
      aria-label={`${label}: ${score} out of 10`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-[135deg]"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={RAG_COLOR[rag]}
          strokeWidth={stroke}
          strokeDasharray={`${filled} ${circumference}`}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <span
          className="font-semibold tabular-nums leading-none"
          style={{ fontSize: size * 0.21 }}
        >
          {score.toFixed(1)}
        </span>
        <span
          className="text-muted-foreground leading-none"
          style={{ fontSize: size * 0.075 }}
        >
          / 10
        </span>
      </div>
    </div>
  )
}
