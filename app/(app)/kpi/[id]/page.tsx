'use client'

import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  ListTodo,
  ShieldCheck,
} from 'lucide-react'
import { use, useState } from 'react'
import { PageHeader } from '@/components/page-header'
import { KpiGauge } from '@/components/kpi/kpi-gauge'
import { RagBadge } from '@/components/kpi/rag-badge'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CURRENT_EMPLOYEE, formatINR, getEmployee } from '@/lib/data'
import { DEFAULT_WEIGHTAGES, PARAMETER_LABELS, type ParameterScores } from '@/lib/kpi'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

const PARAM_META: {
  key: keyof ParameterScores
  icon: typeof ClipboardList
  description: string
}[] = [
  {
    key: 'openPoints',
    icon: ListTodo,
    description: 'Tasks and action items assigned vs closed within SLA',
  },
  {
    key: 'quality',
    icon: ShieldCheck,
    description: 'Accuracy, rework rate, audit and error metrics',
  },
  {
    key: 'quantity',
    icon: ClipboardList,
    description: 'Volume of output delivered against target',
  },
  {
    key: 'attendance',
    icon: CalendarCheck,
    description: 'Presence, punctuality and leave discipline',
  },
  {
    key: 'businessLoss',
    icon: IndianRupee,
    description: 'Financial impact of errors, delays and complaints',
  },
]

const chartConfig = {
  score: { label: 'Raw Score', color: 'var(--color-chart-1)' },
  weighted: { label: 'Weighted Contribution', color: 'var(--color-chart-2)' },
} satisfies ChartConfig

const OPEN_POINTS_ROWS = [
  { task: 'Q2 vendor reconciliation', assigned: '02 Jul', due: '10 Jul', status: 'Closed', aging: '—' },
  { task: 'Warehouse audit follow-up', assigned: '05 Jul', due: '12 Jul', status: 'Closed', aging: '—' },
  { task: 'SOP revision — dispatch flow', assigned: '08 Jul', due: '15 Jul', status: 'Open', aging: '3 days' },
  { task: 'Client escalation RCA report', assigned: '10 Jul', due: '14 Jul', status: 'Closed', aging: '—' },
  { task: 'Monthly MIS data validation', assigned: '11 Jul', due: '18 Jul', status: 'Open', aging: '1 day' },
]

const QUALITY_ROWS = [
  { metric: 'Error rate', value: '1.8%', target: '< 2.5%', met: true },
  { metric: 'Rework instances', value: '2', target: '≤ 3', met: true },
  { metric: 'Internal audit score', value: '94%', target: '≥ 90%', met: true },
  { metric: 'Documentation accuracy', value: '96%', target: '≥ 95%', met: true },
  { metric: 'Process compliance', value: '89%', target: '≥ 92%', met: false },
]

const ATTENDANCE_ROWS = [
  { metric: 'Working days present', value: '21 / 22', met: true },
  { metric: 'Late arrivals', value: '1', met: true },
  { metric: 'Unplanned leaves', value: '1', met: true },
  { metric: 'Overtime hours logged', value: '6 hrs', met: true },
]

const LOSS_ROWS = [
  {
    incident: 'Shipment delay — Order #48213',
    category: 'Operational Delay',
    amount: 12000,
    action: 'Route escalation SOP updated',
  },
]

export default function KpiDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState('openPoints')
  const emp = getEmployee(id) ?? CURRENT_EMPLOYEE
  const weightedData = PARAM_META.map((p) => ({
    parameter: PARAMETER_LABELS[p.key],
    score: emp.scores[p.key],
    weighted:
      Math.round(emp.scores[p.key] * (DEFAULT_WEIGHTAGES[p.key] / 100) * 100) / 100,
  }))

  return (
    <div className="flex flex-col">
      <PageHeader
        title="KPI Detail"
        description={`Parameter-level breakdown for ${emp.name} — July 2026`}
      >
        <RagBadge status={emp.rag} showLabel />
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Summary column */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Score</CardTitle>
            <CardDescription>Weighted composite of 5 parameters</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <KpiGauge score={emp.kpi} size={160} />
            <Separator />
            <div className="flex w-full flex-col gap-3">
              {PARAM_META.map((p) => (
                <div key={p.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {PARAMETER_LABELS[p.key]}
                      <span className="ml-1 text-xs">
                        ({DEFAULT_WEIGHTAGES[p.key]}%)
                      </span>
                    </span>
                    <span className="font-medium tabular-nums">
                      {emp.scores[p.key].toFixed(1)}
                    </span>
                  </div>
                  <Progress value={emp.scores[p.key] * 10} className="h-1.5" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weighted contribution chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Score vs Weighted Contribution</CardTitle>
            <CardDescription>
              How each parameter contributes to the final KPI of {emp.kpi.toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={weightedData}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="parameter"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <YAxis domain={[0, 10]} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="score" fill="var(--color-score)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="weighted" fill="var(--color-weighted)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Parameter deep dive */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Parameter Deep Dive</CardTitle>
          <CardDescription>
            Underlying records feeding each parameter score
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-auto w-full flex-wrap justify-start">
              {PARAM_META.map((p) => (
                <TabsTrigger key={p.key} value={p.key} className="gap-1.5">
                  <p.icon aria-hidden="true" />
                  <span className="hidden sm:inline">{PARAMETER_LABELS[p.key]}</span>
                  <span className="sm:hidden">{PARAMETER_LABELS[p.key].split(' ')[0]}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="openPoints" className="mt-4 flex flex-col gap-3">
              <ParamSummary
                score={emp.scores.openPoints}
                weight={DEFAULT_WEIGHTAGES.openPoints}
                note={`${emp.tasksCompleted} of ${emp.tasksAssigned} assigned points closed. ${emp.tasksPending} open, 1 beyond SLA.`}
              />
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Task / Action Item</TableHead>
                      <TableHead>Assigned</TableHead>
                      <TableHead>Due</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aging</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {OPEN_POINTS_ROWS.map((row) => (
                      <TableRow key={row.task}>
                        <TableCell className="font-medium">{row.task}</TableCell>
                        <TableCell className="text-muted-foreground">{row.assigned}</TableCell>
                        <TableCell className="text-muted-foreground">{row.due}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              row.status === 'Closed'
                                ? 'bg-success/12 text-success border-success/25'
                                : 'bg-warning/15 text-warning-foreground border-warning/35'
                            }
                          >
                            {row.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{row.aging}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="quality" className="mt-4 flex flex-col gap-3">
              <ParamSummary
                score={emp.scores.quality}
                weight={DEFAULT_WEIGHTAGES.quality}
                note="4 of 5 quality metrics met target this month. Process compliance slightly below threshold."
              />
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead>Actual</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead className="text-right">Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {QUALITY_ROWS.map((row) => (
                      <TableRow key={row.metric}>
                        <TableCell className="font-medium">{row.metric}</TableCell>
                        <TableCell className="tabular-nums">{row.value}</TableCell>
                        <TableCell className="text-muted-foreground">{row.target}</TableCell>
                        <TableCell className="text-right">
                          {row.met ? (
                            <span className="inline-flex items-center gap-1 text-sm text-success">
                              <CheckCircle2 className="size-4" aria-hidden="true" /> Met
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-sm text-destructive">
                              <AlertTriangle className="size-4" aria-hidden="true" /> Missed
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="quantity" className="mt-4 flex flex-col gap-3">
              <ParamSummary
                score={emp.scores.quantity}
                weight={DEFAULT_WEIGHTAGES.quantity}
                note={`${emp.tasksCompleted} deliverables completed against a target of 46 — 96% of volume target achieved.`}
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <MiniStat label="Target volume" value="46" />
                <MiniStat label="Delivered" value={String(emp.tasksCompleted)} />
                <MiniStat label="Achievement" value="96%" />
              </div>
            </TabsContent>

            <TabsContent value="attendance" className="mt-4 flex flex-col gap-3">
              <ParamSummary
                score={emp.scores.attendance}
                weight={DEFAULT_WEIGHTAGES.attendance}
                note={`${emp.attendancePct}% attendance for July. All leave taken with prior approval.`}
              />
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ATTENDANCE_ROWS.map((row) => (
                      <TableRow key={row.metric}>
                        <TableCell className="font-medium">{row.metric}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.value}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="businessLoss" className="mt-4 flex flex-col gap-3">
              <ParamSummary
                score={emp.scores.businessLoss}
                weight={DEFAULT_WEIGHTAGES.businessLoss}
                note={`1 incident recorded with an estimated impact of ${formatINR(emp.businessLossAmount)}. Corrective action completed.`}
              />
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Incident</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Impact</TableHead>
                      <TableHead className="text-right">Corrective Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {LOSS_ROWS.map((row) => (
                      <TableRow key={row.incident}>
                        <TableCell className="font-medium">{row.incident}</TableCell>
                        <TableCell className="text-muted-foreground">{row.category}</TableCell>
                        <TableCell className="tabular-nums">{formatINR(row.amount)}</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {row.action}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function ParamSummary({
  score,
  weight,
  note,
}: {
  score: number
  weight: number
  note: string
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground text-pretty">{note}</p>
      <div className="flex shrink-0 items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="text-xs text-muted-foreground">Score</span>
          <span className="text-lg font-semibold tabular-nums">{score.toFixed(1)}/10</span>
        </div>
        <Separator orientation="vertical" className="h-8" />
        <div className="flex flex-col items-end">
          <span className="text-xs text-muted-foreground">Weight</span>
          <span className="text-lg font-semibold tabular-nums">{weight}%</span>
        </div>
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
    </div>
  )
}
