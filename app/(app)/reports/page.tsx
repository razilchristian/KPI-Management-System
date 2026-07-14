'use client'

import { Download, FileBarChart, FileSpreadsheet, FileText, Printer } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '@/components/page-header'
import { RagBadge } from '@/components/kpi/rag-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BRANCH_STATS,
  BUSINESS_LOSS_CATEGORIES,
  COMPANY_MONTHLY,
  DEPARTMENT_STATS,
  EMPLOYEES,
  formatINR,
} from '@/lib/data'
import { getRagStatus } from '@/lib/kpi'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts'

const trendConfig = {
  kpi: { label: 'Avg KPI', color: 'var(--color-chart-1)' },
  productivity: { label: 'Productivity', color: 'var(--color-chart-2)' },
  quality: { label: 'Quality', color: 'var(--color-chart-3)' },
} satisfies ChartConfig

const lossConfig = {
  amount: { label: 'Loss Amount', color: 'var(--color-chart-4)' },
} satisfies ChartConfig

const deptConfig = {
  avgKpi: { label: 'Avg KPI', color: 'var(--color-chart-1)' },
} satisfies ChartConfig

const REPORT_TEMPLATES = [
  {
    name: 'Monthly KPI Summary',
    description: 'Company-wide KPI scores, RAG distribution and month-over-month movement',
    icon: FileBarChart,
    format: 'PDF / Excel',
  },
  {
    name: 'Department Performance Report',
    description: 'Department-level averages, top and bottom performers, attendance',
    icon: FileSpreadsheet,
    format: 'Excel',
  },
  {
    name: 'Business Loss Register',
    description: 'All recorded incidents with category, owner and financial impact',
    icon: FileText,
    format: 'PDF / Excel',
  },
  {
    name: 'Appraisal Input Sheet',
    description: '12-month KPI history per employee, formatted for appraisal cycles',
    icon: FileSpreadsheet,
    format: 'Excel',
  },
]

export default function ReportsPage() {
  const [period, setPeriod] = useState('jul-2026')
  const [dept, setDept] = useState('all')

  const filteredEmployees =
    dept === 'all' ? EMPLOYEES : EMPLOYEES.filter((e) => e.department === dept)

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Reports & Analytics"
        description="Organization-wide performance analytics and exportable reports"
      >
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-36" aria-label="Reporting period">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="jul-2026">July 2026</SelectItem>
              <SelectItem value="jun-2026">June 2026</SelectItem>
              <SelectItem value="q1-2026">Q1 FY26-27</SelectItem>
              <SelectItem value="fy-2026">FY 2026-27 YTD</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm">
          <Printer data-icon="inline-start" aria-hidden="true" />
          Print
        </Button>
        <Button size="sm">
          <Download data-icon="inline-start" aria-hidden="true" />
          Export
        </Button>
      </PageHeader>

      <Tabs defaultValue="trends">
        <TabsList>
          <TabsTrigger value="trends">Performance Trends</TabsTrigger>
          <TabsTrigger value="comparison">Comparisons</TabsTrigger>
          <TabsTrigger value="loss">Business Loss</TabsTrigger>
          <TabsTrigger value="templates">Report Library</TabsTrigger>
        </TabsList>

        {/* Trends */}
        <TabsContent value="trends" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Company Performance Trend</CardTitle>
              <CardDescription>
                Average KPI, productivity and quality — last 6 months
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={trendConfig} className="h-[300px] w-full">
                <LineChart data={COMPANY_MONTHLY}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis domain={[6, 10]} tickLine={false} axisLine={false} width={28} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Line type="monotone" dataKey="kpi" stroke="var(--color-kpi)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="productivity" stroke="var(--color-productivity)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="quality" stroke="var(--color-quality)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div className="flex flex-col gap-1">
                <CardTitle>Employee KPI Register</CardTitle>
                <CardDescription>Individual scores for the selected period</CardDescription>
              </div>
              <Select value={dept} onValueChange={setDept}>
                <SelectTrigger className="w-44" aria-label="Filter by department">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Departments</SelectItem>
                    {DEPARTMENT_STATS.map((d) => (
                      <SelectItem key={d.department} value={d.department}>
                        {d.department}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">KPI</TableHead>
                      <TableHead className="text-right">Attendance</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEmployees.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{e.name}</span>
                            <span className="text-xs text-muted-foreground">{e.id}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{e.department}</TableCell>
                        <TableCell className="text-muted-foreground">{e.branch}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {e.kpi.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{e.attendancePct}%</TableCell>
                        <TableCell>
                          <RagBadge status={e.rag} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Comparisons */}
        <TabsContent value="comparison" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Department Comparison</CardTitle>
              <CardDescription>Average KPI score by department</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={deptConfig} className="h-[280px] w-full">
                <BarChart data={DEPARTMENT_STATS} layout="vertical">
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 10]} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="department"
                    tickLine={false}
                    axisLine={false}
                    width={110}
                    tick={{ fontSize: 12 }}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="avgKpi" fill="var(--color-avgKpi)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Branch Comparison</CardTitle>
              <CardDescription>Location-wise performance summary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Branch</TableHead>
                      <TableHead className="text-right">Headcount</TableHead>
                      <TableHead className="text-right">Avg KPI</TableHead>
                      <TableHead className="text-right">Attendance</TableHead>
                      <TableHead className="text-right">Business Loss</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {BRANCH_STATS.map((b) => (
                      <TableRow key={b.branch}>
                        <TableCell className="font-medium">{b.branch}</TableCell>
                        <TableCell className="text-right tabular-nums">{b.headcount}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {b.avgKpi.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{b.attendance}%</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatINR(b.businessLoss)}
                        </TableCell>
                        <TableCell>
                          <RagBadge status={getRagStatus(b.avgKpi)} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business loss */}
        <TabsContent value="loss" className="mt-4 flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Business Loss by Category</CardTitle>
              <CardDescription>
                Total recorded impact: {formatINR(BUSINESS_LOSS_CATEGORIES.reduce((s, c) => s + c.amount, 0))} across{' '}
                {BUSINESS_LOSS_CATEGORIES.reduce((s, c) => s + c.incidents, 0)} incidents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={lossConfig} className="h-[280px] w-full">
                <BarChart data={BUSINESS_LOSS_CATEGORIES}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="category"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={52}
                    tickFormatter={(v: number) => formatINR(v)}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="amount" fill="var(--color-amount)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Loss Register</CardTitle>
              <CardDescription>Incidents by category — July 2026</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Incidents</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Share of Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {BUSINESS_LOSS_CATEGORIES.map((c) => {
                      const total = BUSINESS_LOSS_CATEGORIES.reduce((s, x) => s + x.amount, 0)
                      return (
                        <TableRow key={c.category}>
                          <TableCell className="font-medium">{c.category}</TableCell>
                          <TableCell className="text-right tabular-nums">{c.incidents}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatINR(c.amount)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {Math.round((c.amount / total) * 100)}%
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Report templates */}
        <TabsContent value="templates" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {REPORT_TEMPLATES.map((t) => (
              <Card key={t.name}>
                <CardContent className="flex items-start gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent">
                    <t.icon className="size-5 text-accent-foreground" aria-hidden="true" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{t.name}</span>
                      <Badge variant="secondary">{t.format}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground text-pretty">
                      {t.description}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="shrink-0">
                    <Download data-icon="inline-start" aria-hidden="true" />
                    Generate
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
