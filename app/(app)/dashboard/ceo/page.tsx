'use client'

import {
  AlertTriangle,
  Building2,
  CalendarCheck,
  Gauge,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { Line, LineChart, Pie, PieChart, XAxis, YAxis } from 'recharts'
import { KpiGauge } from '@/components/kpi/kpi-gauge'
import { RagBadge } from '@/components/kpi/rag-badge'
import { StatCard } from '@/components/kpi/stat-card'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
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
  BRANCH_STATS,
  COMPANY_MONTHLY,
  DEPARTMENT_STATS,
  EMPLOYEES,
  RAG_DISTRIBUTION,
  TOTAL_EMPLOYEES,
  formatINR,
} from '@/lib/data'
import { getRagStatus } from '@/lib/kpi'

const trendConfig = {
  productivity: { label: 'Productivity', color: 'var(--color-chart-1)' },
  quality: { label: 'Quality', color: 'var(--color-chart-2)' },
} satisfies ChartConfig

const lossTrendConfig = {
  businessLoss: { label: 'Business Loss', color: 'var(--color-chart-4)' },
} satisfies ChartConfig

const ragConfig = {
  count: { label: 'Employees' },
  Green: { label: 'Green', color: 'var(--color-success)' },
  Amber: { label: 'Amber', color: 'var(--color-warning)' },
  Red: { label: 'Red', color: 'var(--color-destructive)' },
} satisfies ChartConfig

const sorted = [...EMPLOYEES].sort((a, b) => b.kpi - a.kpi)
const topEmployees = sorted.slice(0, 4)
const bottomEmployees = sorted.slice(-3).reverse()
const rankedDepts = [...DEPARTMENT_STATS].sort((a, b) => b.avgKpi - a.avgKpi)
const rankedBranches = [...BRANCH_STATS].sort((a, b) => b.avgKpi - a.avgKpi)
const companyKpi = COMPANY_MONTHLY[COMPANY_MONTHLY.length - 1].kpi

export default function CeoDashboard() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Executive Performance Overview"
        description="Company-wide KPI health across all departments and branches · July 2026"
      >
        <Select defaultValue="q3">
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="jul">July 2026</SelectItem>
              <SelectItem value="q3">Q3 FY 2025-26</SelectItem>
              <SelectItem value="ytd">Year to date</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </PageHeader>

      {/* Hero: company gauge + RAG distribution + trends */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Company KPI</CardTitle>
            <CardDescription>Weighted average · {TOTAL_EMPLOYEES} employees</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <KpiGauge score={companyKpi} size={170} label="Company KPI" />
            <RagBadge status={getRagStatus(companyKpi)} showLabel />
            <p className="text-center text-xs text-muted-foreground">
              +0.6 improvement over the last 6 months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>RAG Distribution</CardTitle>
            <CardDescription>Employee classification · July 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={ragConfig} className="mx-auto h-56 w-full">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
                <Pie
                  data={RAG_DISTRIBUTION}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={52}
                  strokeWidth={4}
                />
                <ChartLegend content={<ChartLegendContent nameKey="status" />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Productivity & Quality Trend</CardTitle>
            <CardDescription>Company averages · last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={trendConfig} className="h-56 w-full">
              <LineChart data={COMPANY_MONTHLY} margin={{ left: -22, right: 8, top: 8 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis domain={[6, 10]} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line dataKey="productivity" type="monotone" stroke="var(--color-productivity)" strokeWidth={2} dot={false} />
                <Line dataKey="quality" type="monotone" stroke="var(--color-quality)" strokeWidth={2} dot={false} />
                <ChartLegend content={<ChartLegendContent />} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Green Employees" value={`${RAG_DISTRIBUTION[0].count}`} icon={TrendingUp} delta="+12" deltaLabel="vs June" deltaPositive />
        <StatCard title="Amber Employees" value={`${RAG_DISTRIBUTION[1].count}`} icon={Users} delta="-5" deltaLabel="vs June" deltaPositive />
        <StatCard title="Red Employees" value={`${RAG_DISTRIBUTION[2].count}`} icon={TrendingDown} delta="-3" deltaLabel="vs June" deltaPositive />
        <StatCard title="Average Attendance" value="93%" icon={CalendarCheck} delta="+1%" deltaLabel="vs June" deltaPositive />
      </div>

      {/* Rankings */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Department Ranking</CardTitle>
            <CardDescription>By average KPI · July 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead className="text-right">Avg KPI</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankedDepts.map((d, i) => (
                    <TableRow key={d.department}>
                      <TableCell className="font-medium tabular-nums text-muted-foreground">{i + 1}</TableCell>
                      <TableCell className="font-medium">{d.department}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{d.avgKpi.toFixed(1)}</TableCell>
                      <TableCell>
                        <RagBadge status={d.rag} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Branch Ranking</CardTitle>
            <CardDescription>By average KPI · July 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead className="text-right">Avg KPI</TableHead>
                    <TableHead className="hidden text-right sm:table-cell">Headcount</TableHead>
                    <TableHead className="hidden text-right md:table-cell">Business Loss</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankedBranches.map((b, i) => (
                    <TableRow key={b.branch}>
                      <TableCell className="font-medium tabular-nums text-muted-foreground">{i + 1}</TableCell>
                      <TableCell className="flex items-center gap-2 font-medium">
                        <Building2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
                        {b.branch}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{b.avgKpi.toFixed(1)}</TableCell>
                      <TableCell className="hidden text-right tabular-nums sm:table-cell">{b.headcount}</TableCell>
                      <TableCell className="hidden text-right tabular-nums md:table-cell">{formatINR(b.businessLoss)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Business loss trend + top/bottom employees */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Business Loss Trend</CardTitle>
            <CardDescription>Monthly total (₹) · improving overall</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={lossTrendConfig} className="h-52 w-full">
              <LineChart data={COMPANY_MONTHLY} margin={{ left: -8, right: 8, top: 8 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickFormatter={(v: number) => formatINR(v)} width={52} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line dataKey="businessLoss" type="monotone" stroke="var(--color-businessLoss)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Employees</CardTitle>
            <CardDescription>Company-wide leaders</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {topEmployees.map((e, i) => (
              <Link
                key={e.id}
                href={`/employees/${e.id}`}
                className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-accent/50"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success/12 text-xs font-semibold text-success">
                  {i + 1}
                </span>
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {e.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate text-sm font-medium">{e.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {e.department} · {e.branch}
                  </span>
                </div>
                <span className="font-semibold tabular-nums">{e.kpi.toFixed(1)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Requires Intervention</CardTitle>
            <CardDescription>Lowest company-wide scores</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {bottomEmployees.map((e) => (
              <Link
                key={e.id}
                href={`/employees/${e.id}`}
                className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-accent/50"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {e.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate text-sm font-medium">{e.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {e.department} · {e.branch}
                  </span>
                </div>
                <RagBadge status={e.rag} />
                <span className="font-semibold tabular-nums">{e.kpi.toFixed(1)}</span>
              </Link>
            ))}
            <div className="mt-1 flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs leading-relaxed text-warning-foreground">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                {RAG_DISTRIBUTION[2].count} employees in the red band. HR improvement plans
                active for Customer Service and Logistics.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
