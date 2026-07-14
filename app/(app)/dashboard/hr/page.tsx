'use client'

import {
  AlertTriangle,
  ArrowUpRight,
  CalendarCheck,
  FileBarChart,
  Gauge,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { Area, AreaChart, Bar, BarChart, XAxis, YAxis } from 'recharts'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  COMPANY_MONTHLY,
  DEPARTMENT_STATS,
  TOTAL_EMPLOYEES,
  formatINR,
} from '@/lib/data'
import { DEFAULT_WEIGHTAGES } from '@/lib/kpi'

const attendanceConfig = {
  attendance: { label: 'Attendance %', color: 'var(--color-chart-1)' },
} satisfies ChartConfig

const lossConfig = {
  businessLoss: { label: 'Business Loss', color: 'var(--color-chart-4)' },
} satisfies ChartConfig

const distributionConfig = {
  count: { label: 'Employees', color: 'var(--color-chart-1)' },
} satisfies ChartConfig

const KPI_DISTRIBUTION = [
  { band: '9–10', count: 24 },
  { band: '8–9', count: 58 },
  { band: '7–8', count: 46 },
  { band: '6–7', count: 31 },
  { band: '5–6', count: 12 },
  { band: '<5', count: 5 },
]

// Heatmap: departments x last 6 months avg KPI
const HEATMAP: { department: string; values: number[] }[] = [
  { department: 'Operations', values: [7.6, 7.8, 7.9, 8.0, 8.0, 8.1] },
  { department: 'Sales', values: [8.3, 8.4, 8.2, 8.5, 8.6, 8.7] },
  { department: 'Finance', values: [8.6, 8.7, 8.8, 8.8, 8.9, 8.9] },
  { department: 'Logistics', values: [7.4, 7.2, 7.0, 7.0, 6.8, 6.9] },
  { department: 'Customer Service', values: [7.0, 6.9, 6.7, 6.5, 6.4, 6.4] },
  { department: 'IT', values: [8.0, 8.1, 8.2, 8.3, 8.3, 8.4] },
]
const HEATMAP_MONTHS = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']

function heatColor(v: number): string {
  if (v >= 8.5) return 'bg-success text-success-foreground'
  if (v >= 8.0) return 'bg-success/55 text-foreground'
  if (v >= 7.0) return 'bg-warning/50 text-foreground'
  if (v >= 6.5) return 'bg-warning text-warning-foreground'
  return 'bg-destructive/75 text-primary-foreground'
}

export default function HrDashboard() {
  const companyAvg = COMPANY_MONTHLY[COMPANY_MONTHLY.length - 1].kpi
  const totalLoss = COMPANY_MONTHLY[COMPANY_MONTHLY.length - 1].businessLoss

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="HR Performance Analytics"
        description="Company-wide KPI health · July 2026 evaluation cycle"
      >
        <Button variant="outline" asChild>
          <Link href="/reports">
            <FileBarChart data-icon="inline-start" aria-hidden="true" />
            Reports
          </Link>
        </Button>
        <Button asChild>
          <Link href="/settings/weightage">
            <SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
            Configure Weightages
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Employees" value={`${TOTAL_EMPLOYEES}`} icon={Users} delta="+4" deltaLabel="joined this month" deltaPositive />
        <StatCard title="Company Average KPI" value={`${companyAvg} / 10`} icon={Gauge} delta="+0.1" deltaLabel="vs June" deltaPositive />
        <StatCard title="Average Attendance" value="93%" icon={CalendarCheck} delta="+1%" deltaLabel="vs June" deltaPositive />
        <StatCard title="Business Loss (Jul)" value={formatINR(totalLoss)} icon={AlertTriangle} delta="+13%" deltaLabel="vs June" deltaPositive={false} />
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Heatmap</CardTitle>
          <CardDescription>Average KPI by department over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-separate border-spacing-1">
              <thead>
                <tr>
                  <th scope="col" className="w-40 px-2 text-left text-xs font-medium text-muted-foreground">
                    Department
                  </th>
                  {HEATMAP_MONTHS.map((m) => (
                    <th scope="col" key={m} className="px-1 pb-1 text-center text-xs font-medium text-muted-foreground">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HEATMAP.map((row) => (
                  <tr key={row.department}>
                    <th scope="row" className="px-2 text-left text-sm font-medium">
                      {row.department}
                    </th>
                    {row.values.map((v, i) => (
                      <td key={`${row.department}-${HEATMAP_MONTHS[i]}`} className="p-0">
                        <div
                          className={`flex h-9 items-center justify-center rounded text-xs font-medium tabular-nums ${heatColor(v)}`}
                          title={`${row.department} · ${HEATMAP_MONTHS[i]}: ${v.toFixed(1)}`}
                        >
                          {v.toFixed(1)}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-success" aria-hidden="true" /> 8.5+ Excellent
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-warning" aria-hidden="true" /> 6.5–8.4 Monitoring
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-destructive/75" aria-hidden="true" /> Below 6.5 Attention
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Analytics</CardTitle>
            <CardDescription>Company attendance % · last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={attendanceConfig} className="h-52 w-full">
              <AreaChart data={COMPANY_MONTHLY} margin={{ left: -20, right: 12, top: 8 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis domain={[80, 100]} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  dataKey="attendance"
                  type="monotone"
                  stroke="var(--color-attendance)"
                  fill="var(--color-attendance)"
                  fillOpacity={0.12}
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Business Loss Analytics</CardTitle>
            <CardDescription>Total monthly business loss (₹)</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={lossConfig} className="h-52 w-full">
              <BarChart data={COMPANY_MONTHLY} margin={{ left: -8, right: 12, top: 8 }}>
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => formatINR(v)}
                  width={52}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="businessLoss" fill="var(--color-businessLoss)" radius={4} barSize={26} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly KPI Distribution</CardTitle>
            <CardDescription>Employees per score band · July 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={distributionConfig} className="h-52 w-full">
              <BarChart data={KPI_DISTRIBUTION} margin={{ left: -20, right: 12, top: 8 }}>
                <XAxis dataKey="band" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={4} barSize={32} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current Weightage Configuration</CardTitle>
            <CardDescription>Applied to all KPI calculations · editable by HR</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {(
              [
                ['Open Points', DEFAULT_WEIGHTAGES.openPoints],
                ['Quality of Work', DEFAULT_WEIGHTAGES.quality],
                ['Quantity of Work', DEFAULT_WEIGHTAGES.quantity],
                ['Attendance', DEFAULT_WEIGHTAGES.attendance],
                ['Business Loss', DEFAULT_WEIGHTAGES.businessLoss],
              ] as const
            ).map(([label, weight]) => (
              <div key={label} className="flex items-center gap-3">
                <span className="w-36 shrink-0 text-sm">{label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${weight * 2.5}%` }}
                  />
                </div>
                <span className="w-10 text-right text-sm font-medium tabular-nums">{weight}%</span>
              </div>
            ))}
            <Button variant="outline" className="mt-2 self-start" asChild>
              <Link href="/settings/weightage">
                Edit weightages
                <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Department performance table */}
      <Card>
        <CardHeader>
          <CardTitle>Department Performance</CardTitle>
          <CardDescription>KPI, attendance, open points and business loss by department</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Department</TableHead>
                  <TableHead className="text-right">Headcount</TableHead>
                  <TableHead className="text-right">Avg KPI</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Attendance</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Business Loss</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPARTMENT_STATS.map((d) => (
                  <TableRow key={d.department}>
                    <TableCell className="font-medium">{d.department}</TableCell>
                    <TableCell className="text-right tabular-nums">{d.headcount}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{d.avgKpi.toFixed(1)}</TableCell>
                    <TableCell>
                      <RagBadge status={d.rag} />
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">{d.attendance}%</TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">{formatINR(d.businessLoss)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
