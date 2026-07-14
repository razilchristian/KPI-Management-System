'use client'

import {
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  Mail,
  MapPin,
  Target,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { RagBadge } from '@/components/kpi/rag-badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { use } from 'react'
import { CURRENT_EMPLOYEE, getEmployee } from '@/lib/data'
import { DEFAULT_WEIGHTAGES, PARAMETER_LABELS, type ParameterScores } from '@/lib/kpi'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ATTENDANCE_LOGS } from '@/lib/attendance-data'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const chartConfig = {
  score: { label: 'KPI Score', color: 'var(--color-chart-1)' },
} satisfies ChartConfig

const PARAM_KEYS = Object.keys(PARAMETER_LABELS) as (keyof ParameterScores)[]

const MILESTONES = [
  { title: 'Best Performer — Q1 2026', detail: 'Operations, Mumbai HQ', icon: Award },
  { title: '12 consecutive green months', detail: 'Aug 2024 – Jul 2025', icon: TrendingUp },
  { title: 'Process Excellence Award', detail: 'Dispatch SOP revamp, 2025', icon: Target },
]

export default function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const emp = getEmployee(id) ?? CURRENT_EMPLOYEE
  return (
    <div className="flex flex-col">
      <PageHeader
        title="Employee Profile"
        description="Personal performance record and career snapshot"
      >
        <Button variant="outline" size="sm">
          Download Profile
        </Button>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Identity card */}
        <Card>
          <CardContent className="flex flex-col items-center gap-4 pt-2 text-center">
            <Avatar className="size-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {emp.initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold">{emp.name}</h2>
              <p className="text-sm text-muted-foreground">{emp.designation}</p>
              <div className="mt-1 flex items-center justify-center gap-2">
                <Badge variant="secondary">{emp.id}</Badge>
                <RagBadge status={emp.rag} />
              </div>
            </div>
            <Separator />
            <div className="flex w-full flex-col gap-2.5 text-left text-sm">
              <ProfileRow icon={Building2} label="Department" value={emp.department} />
              <ProfileRow icon={MapPin} label="Branch" value={emp.branch} />
              <ProfileRow icon={UserRound} label="Reporting Manager" value={emp.manager} />
              <ProfileRow icon={CalendarDays} label="Date of Joining" value={emp.joinDate} />
              <ProfileRow icon={Mail} label="Email" value={emp.email} />
              <ProfileRow icon={Briefcase} label="Review Status" value={emp.reviewStatus} />
            </div>
          </CardContent>
        </Card>

        {/* Performance history */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>KPI History — Last 6 Months</CardTitle>
            <CardDescription>
              Current score {emp.kpi.toFixed(1)}/10 — trending upward
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[240px] w-full">
              <AreaChart data={emp.monthlyKpi}>
                <defs>
                  <linearGradient id="profileFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-score)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--color-score)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis domain={[0, 10]} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--color-score)"
                  strokeWidth={2}
                  fill="url(#profileFill)"
                />
              </AreaChart>
            </ChartContainer>

            <Separator className="my-4" />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Current Parameter Scores</h3>
                {PARAM_KEYS.map((key) => (
                  <div key={key} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {PARAMETER_LABELS[key]}
                        <span className="ml-1 text-xs">({DEFAULT_WEIGHTAGES[key]}%)</span>
                      </span>
                      <span className="font-medium tabular-nums">
                        {emp.scores[key].toFixed(1)}
                      </span>
                    </div>
                    <Progress value={emp.scores[key] * 10} className="h-1.5" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Strengths</h3>
                <div className="flex flex-wrap gap-1.5">
                  {emp.strengths.map((s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className="bg-success/12 text-success border-success/25"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
                <h3 className="mt-2 text-sm font-medium">Improvement Areas</h3>
                <div className="flex flex-wrap gap-1.5">
                  {emp.improvements.map((s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className="bg-warning/15 text-warning-foreground border-warning/35"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Manager remarks */}
        <Card>
          <CardHeader>
            <CardTitle>Latest Manager Remarks</CardTitle>
            <CardDescription>July 2026 review — {emp.manager}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
              {emp.managerRemarks}
            </p>
          </CardContent>
        </Card>

        {/* Milestones */}
        <Card>
          <CardHeader>
            <CardTitle>Recognition & Milestones</CardTitle>
            <CardDescription>Career highlights on record</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {MILESTONES.map((m) => (
              <div key={m.title} className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-accent">
                  <m.icon className="size-4 text-accent-foreground" aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{m.title}</span>
                  <span className="text-xs text-muted-foreground">{m.detail}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Attendance Logs</CardTitle>
            <CardDescription>July 2026 - Daily swipe records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Day</TableHead>
                    <TableHead>In</TableHead>
                    <TableHead>Out</TableHead>
                    <TableHead>Late By</TableHead>
                    <TableHead className="text-right">Hours</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ATTENDANCE_LOGS.map((log, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{log.date}</TableCell>
                      <TableCell>{log.day}</TableCell>
                      <TableCell>{log.inTime}</TableCell>
                      <TableCell>{log.outTime}</TableCell>
                      <TableCell>{log.lateBy !== '--' ? <span className="text-destructive font-medium">{log.lateBy}</span> : '--'}</TableCell>
                      <TableCell className="text-right tabular-nums">{log.hours}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={log.status === 'present' ? 'outline' : log.status === 'Late' ? 'secondary' : 'destructive'} className={log.status === 'present' ? 'bg-success/10 text-success border-success/20' : log.status === 'Late' ? 'bg-warning/10 text-warning-foreground border-warning/20' : ''}>
                          {log.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ProfileRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto truncate font-medium">{value}</span>
    </div>
  )
}
