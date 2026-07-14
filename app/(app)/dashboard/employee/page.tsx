'use client'

import {
  AlertTriangle,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Gauge as GaugeIcon,
  Sparkles,
  Target,
} from 'lucide-react'
import Link from 'next/link'
import { Line, LineChart, XAxis, YAxis } from 'recharts'
import { KpiGauge } from '@/components/kpi/kpi-gauge'
import { RagBadge } from '@/components/kpi/rag-badge'
import { StatCard } from '@/components/kpi/stat-card'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CURRENT_EMPLOYEE, formatINR } from '@/lib/data'
import { DEFAULT_WEIGHTAGES, PARAMETER_LABELS, getRagStatus } from '@/lib/kpi'

const chartConfig = {
  score: { label: 'KPI Score', color: 'var(--color-chart-1)' },
} satisfies ChartConfig

const emp = CURRENT_EMPLOYEE

const parameterRows = (
  [
    ['openPoints', DEFAULT_WEIGHTAGES.openPoints],
    ['quality', DEFAULT_WEIGHTAGES.quality],
    ['quantity', DEFAULT_WEIGHTAGES.quantity],
    ['attendance', DEFAULT_WEIGHTAGES.attendance],
    ['businessLoss', DEFAULT_WEIGHTAGES.businessLoss],
  ] as const
).map(([key, weight]) => ({
  key,
  label: PARAMETER_LABELS[key],
  score: emp.scores[key],
  weight,
  weighted: Math.round(emp.scores[key] * weight) / 100,
}))

export default function EmployeeDashboard() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={`Welcome back, ${emp.name.split(' ')[0]}`}
        description={`Performance summary for July 2026 · ${emp.designation} · ${emp.department}`}
      >
        <Button variant="outline" asChild>
          <Link href={`/kpi/${emp.id}`}>
            View calculation
            <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        </Button>
      </PageHeader>

      {/* Hero row: gauge + trend */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Overall KPI Score</CardTitle>
            <CardDescription>Weighted across 5 parameters</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <KpiGauge score={emp.kpi} size={190} />
            <RagBadge status={emp.rag} showLabel />
            <p className="text-center text-xs text-muted-foreground">
              +0.4 vs June 2026 · Rank 4 of 42 in {emp.department}
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Monthly KPI Trend</CardTitle>
            <CardDescription>Last 6 months performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-56 w-full">
              <LineChart data={emp.monthlyKpi} margin={{ left: -20, right: 12, top: 8 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis domain={[0, 10]} tickLine={false} axisLine={false} tickMargin={4} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  dataKey="score"
                  type="monotone"
                  stroke="var(--color-score)"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: 'var(--color-score)' }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Attendance"
          value={`${emp.attendancePct}%`}
          icon={CalendarCheck}
          delta="+2%"
          deltaLabel="vs last month"
          deltaPositive
        />
        <StatCard
          title="Tasks Completed"
          value={`${emp.tasksCompleted} / ${emp.tasksAssigned}`}
          icon={CheckCircle2}
          delta="+6"
          deltaLabel="vs last month"
          deltaPositive
        />
        <StatCard
          title="Open Points Pending"
          value={`${emp.tasksPending}`}
          icon={ClipboardList}
          delta="-3"
          deltaLabel="vs last month"
          deltaPositive
        />
        <StatCard
          title="Business Loss"
          value={formatINR(emp.businessLossAmount)}
          icon={AlertTriangle}
          delta="1 incident"
          deltaLabel="this month"
          deltaPositive={false}
        />
      </div>

      {/* Parameter breakdown + summary */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Parameter Breakdown</CardTitle>
            <CardDescription>
              Individual scores normalized to /10, then weighted
            </CardDescription>
          </CardHeader>
          <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parameter</TableHead>
                  <TableHead className="w-[30%]">Score</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Contribution</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parameterRows.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={row.score * 10} className="h-1.5" />
                        <span className="w-8 text-xs tabular-nums text-muted-foreground">
                          {row.score.toFixed(1)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                      {row.weight}%
                    </TableCell>
                    <TableCell className="text-right text-sm font-medium tabular-nums">
                      {row.weighted.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell className="font-semibold">Final KPI Score</TableCell>
                  <TableCell />
                  <TableCell className="text-right text-sm text-muted-foreground">100%</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {emp.kpi.toFixed(2)} / 10
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
            <CardDescription>Manager evaluation · July 2026</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
              {emp.managerRemarks}
            </p>
            <Separator />
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Sparkles className="size-3.5 text-success" aria-hidden="true" />
                Top Strengths
              </span>
              <ul className="flex flex-col gap-1.5">
                {emp.strengths.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="size-1 rounded-full bg-success" aria-hidden="true" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <Target className="size-3.5 text-warning" aria-hidden="true" />
                Areas for Improvement
              </span>
              <ul className="flex flex-col gap-1.5">
                {emp.improvements.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="size-1 rounded-full bg-warning" aria-hidden="true" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly history */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly KPI History</CardTitle>
          <CardDescription>Score, classification and movement by month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead>KPI Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Change</TableHead>
                  <TableHead className="text-right">Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...emp.monthlyKpi].reverse().map((m, i, arr) => {
                  const prev = arr[i + 1]?.score
                  const change = prev !== undefined ? m.score - prev : 0
                  return (
                    <TableRow key={m.month}>
                      <TableCell className="font-medium">{m.month} 2026</TableCell>
                      <TableCell className="tabular-nums">{m.score.toFixed(1)} / 10</TableCell>
                      <TableCell>
                        <RagBadge status={getRagStatus(m.score)} />
                      </TableCell>
                      <TableCell
                        className={`text-right tabular-nums ${
                          change > 0 ? 'text-success' : change < 0 ? 'text-destructive' : 'text-muted-foreground'
                        }`}
                      >
                        {prev !== undefined
                          ? `${change > 0 ? '+' : ''}${change.toFixed(1)}`
                          : '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/kpi/${emp.id}`}>
                            <GaugeIcon data-icon="inline-start" aria-hidden="true" />
                            View
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
