'use client'

import {
  AlertTriangle,
  ArrowUpRight,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import { RagBadge } from '@/components/kpi/rag-badge'
import { StatCard } from '@/components/kpi/stat-card'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BRANCHES,
  BUSINESS_LOSS_CATEGORIES,
  DEPARTMENTS,
  DEPARTMENT_STATS,
  EMPLOYEES,
  formatINR,
} from '@/lib/data'

const deptChartConfig = {
  avgKpi: { label: 'Avg KPI', color: 'var(--color-chart-1)' },
} satisfies ChartConfig

const sorted = [...EMPLOYEES].sort((a, b) => b.kpi - a.kpi)
const topPerformers = sorted.slice(0, 3)
const lowestPerformers = sorted.slice(-3).reverse()
const teamAvg =
  Math.round((EMPLOYEES.reduce((s, e) => s + e.kpi, 0) / EMPLOYEES.length) * 10) / 10
const pendingReviews = EMPLOYEES.filter((e) => e.reviewStatus !== 'Approved')
const avgAttendance = Math.round(
  EMPLOYEES.reduce((s, e) => s + e.attendancePct, 0) / EMPLOYEES.length,
)
const totalPending = EMPLOYEES.reduce((s, e) => s + e.tasksPending, 0)

export default function ManagerDashboard() {
  const [dept, setDept] = useState('all')
  const [branch, setBranch] = useState('all')

  const team = EMPLOYEES.filter(
    (e) =>
      (dept === 'all' || e.department === dept) &&
      (branch === 'all' || e.branch === branch),
  )

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Team KPI Overview"
        description="July 2026 · Reporting to Priya Nair · 8 direct reports"
      >
        <Select defaultValue="jul">
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="jul">July 2026</SelectItem>
              <SelectItem value="jun">June 2026</SelectItem>
              <SelectItem value="may">May 2026</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={dept} onValueChange={setDept}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All Departments</SelectItem>
              {DEPARTMENTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select value={branch} onValueChange={setBranch}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Branch" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All Branches</SelectItem>
              {BRANCHES.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Team Average KPI" value={`${teamAvg} / 10`} icon={Users} delta="+0.3" deltaLabel="vs June" deltaPositive />
        <StatCard title="Pending Reviews" value={`${pendingReviews.length}`} icon={ClipboardCheck} delta="Due 31 Jul" deltaLabel="evaluation cycle" deltaPositive={false} />
        <StatCard title="Team Attendance" value={`${avgAttendance}%`} icon={CalendarCheck} delta="+1%" deltaLabel="vs June" deltaPositive />
        <StatCard title="Open Points Pending" value={`${totalPending}`} icon={ClipboardList} delta="+9" deltaLabel="vs June" deltaPositive={false} />
      </div>

      {/* Team table */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>
            {team.length} employees · click a row action to drill into the KPI calculation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead className="hidden md:table-cell">Department</TableHead>
                  <TableHead className="hidden lg:table-cell">Branch</TableHead>
                  <TableHead className="text-right">KPI</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Review</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {team.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                            {e.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col leading-tight">
                          <span className="text-sm font-medium">{e.name}</span>
                          <span className="text-xs text-muted-foreground">{e.designation}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-sm md:table-cell">{e.department}</TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">{e.branch}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{e.kpi.toFixed(1)}</TableCell>
                    <TableCell>
                      <RagBadge status={e.rag} />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        variant={e.reviewStatus === 'Approved' ? 'secondary' : 'outline'}
                        className={e.reviewStatus !== 'Approved' ? 'text-warning-foreground border-warning/40 bg-warning/10' : ''}
                      >
                        {e.reviewStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/kpi/${e.id}`}>
                          Evaluate
                          <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Department comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Department Comparison</CardTitle>
            <CardDescription>Average KPI by department · July 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={deptChartConfig} className="h-64 w-full">
              <BarChart
                data={DEPARTMENT_STATS}
                layout="vertical"
                margin={{ left: 30, right: 12 }}
              >
                <XAxis type="number" domain={[0, 10]} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="department"
                  tickLine={false}
                  axisLine={false}
                  width={100}
                  tick={{ fontSize: 12 }}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="avgKpi" fill="var(--color-avgKpi)" radius={4} barSize={18} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Business loss report */}
        <Card>
          <CardHeader>
            <CardTitle>Business Loss Report</CardTitle>
            <CardDescription>Incidents by category · July 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Incidents</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {BUSINESS_LOSS_CATEGORIES.map((c) => (
                    <TableRow key={c.category}>
                      <TableCell className="flex items-center gap-2 font-medium">
                        <AlertTriangle className="size-3.5 text-warning" aria-hidden="true" />
                        {c.category}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{c.incidents}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatINR(c.amount)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell className="font-semibold">Total</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {BUSINESS_LOSS_CATEGORIES.reduce((s, c) => s + c.incidents, 0)}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatINR(BUSINESS_LOSS_CATEGORIES.reduce((s, c) => s + c.amount, 0))}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top / lowest performers */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Performers</CardTitle>
            <CardDescription>Highest KPI scores this month</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {topPerformers.map((e, i) => (
              <Link
                key={e.id}
                href={`/employees/${e.id}`}
                className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-success/12 text-xs font-semibold text-success">
                  {i + 1}
                </span>
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {e.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate text-sm font-medium">{e.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{e.department}</span>
                </div>
                <span className="font-semibold tabular-nums">{e.kpi.toFixed(1)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Needs Attention</CardTitle>
            <CardDescription>Lowest KPI scores this month</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {lowestPerformers.map((e) => (
              <Link
                key={e.id}
                href={`/employees/${e.id}`}
                className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {e.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate text-sm font-medium">{e.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{e.department}</span>
                </div>
                <RagBadge status={e.rag} />
                <span className="font-semibold tabular-nums">{e.kpi.toFixed(1)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
