'use client'

import { Calculator, Info, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { KpiGauge } from '@/components/kpi/kpi-gauge'
import { RagBadge } from '@/components/kpi/rag-badge'
import { PageHeader } from '@/components/page-header'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EMPLOYEES } from '@/lib/data'
import {
  DEFAULT_WEIGHTAGES,
  PARAMETER_LABELS,
  calculateKpi,
  getRagStatus,
  type ParameterScores,
} from '@/lib/kpi'

const PARAM_META: {
  key: keyof ParameterScores
  weight: number
  hint: string
}[] = [
  { key: 'openPoints', weight: DEFAULT_WEIGHTAGES.openPoints, hint: 'Derived from task completion % in the Open Points module' },
  { key: 'quality', weight: DEFAULT_WEIGHTAGES.quality, hint: 'Error rate, complaints, audit score, rework and manager rating' },
  { key: 'quantity', weight: DEFAULT_WEIGHTAGES.quantity, hint: 'Output volume vs department target (tasks, orders, tickets)' },
  { key: 'attendance', weight: DEFAULT_WEIGHTAGES.attendance, hint: 'Auto-fetched attendance % from the Attendance module' },
  { key: 'businessLoss', weight: DEFAULT_WEIGHTAGES.businessLoss, hint: 'Inverted — higher loss incidents reduce this score' },
]

export default function KpiCalculationPage() {
  const [empId, setEmpId] = useState(EMPLOYEES[0].id)
  const source = EMPLOYEES.find((e) => e.id === empId) ?? EMPLOYEES[0]
  const [scores, setScores] = useState<ParameterScores>(source.scores)

  const kpi = calculateKpi(scores)
  const rag = getRagStatus(kpi)

  function loadEmployee(id: string) {
    setEmpId(id)
    const emp = EMPLOYEES.find((e) => e.id === id)
    if (emp) setScores(emp.scores)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="KPI Calculation"
        description="Simulate how parameter scores and weightages produce the final KPI score"
      >
        <Select value={empId} onValueChange={loadEmployee}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {EMPLOYEES.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name} · {e.id}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={() => setScores(source.scores)}>
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Reset
        </Button>
      </PageHeader>

      <Alert>
        <Info aria-hidden="true" />
        <AlertTitle>How it works</AlertTitle>
        <AlertDescription>
          Each parameter is first normalized into a score out of 10, then multiplied by its
          HR-configured weightage. The weighted contributions are summed into one Overall KPI
          Score out of 10 with Green / Amber / Red classification.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Sliders */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Parameter Scores</CardTitle>
            <CardDescription>Adjust normalized scores (0–10) to simulate outcomes</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {PARAM_META.map((p) => (
              <div key={p.key} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {PARAMETER_LABELS[p.key]}{' '}
                      <span className="font-normal text-muted-foreground">· {p.weight}% weight</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{p.hint}</span>
                  </div>
                  <span className="w-12 shrink-0 text-right font-semibold tabular-nums">
                    {scores[p.key].toFixed(1)}
                  </span>
                </div>
                <Slider
                  value={[scores[p.key]]}
                  min={0}
                  max={10}
                  step={0.1}
                  onValueChange={([v]) => setScores((s) => ({ ...s, [p.key]: v }))}
                  aria-label={`${PARAMETER_LABELS[p.key]} score`}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Result */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Calculated Result</CardTitle>
            <CardDescription>Live output for {source.name}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <KpiGauge score={kpi} size={180} />
            <RagBadge status={rag} showLabel />
            <div className="w-full rounded-lg bg-muted/60 p-3 text-center text-xs leading-relaxed text-muted-foreground">
              <Calculator className="mx-auto mb-1 size-4" aria-hidden="true" />
              Final Score = Σ (Parameter Score × Weight)
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown table */}
      <Card>
        <CardHeader>
          <CardTitle>Calculation Breakdown</CardTitle>
          <CardDescription>Step-by-step weighted contribution per parameter</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parameter</TableHead>
                  <TableHead className="text-right">Normalized Score</TableHead>
                  <TableHead className="text-right">Weightage</TableHead>
                  <TableHead className="text-right">Calculation</TableHead>
                  <TableHead className="text-right">Contribution</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PARAM_META.map((p) => {
                  const score = scores[p.key]
                  const contribution = (score * p.weight) / 100
                  return (
                    <TableRow key={p.key}>
                      <TableCell className="font-medium">{PARAMETER_LABELS[p.key]}</TableCell>
                      <TableCell className="text-right tabular-nums">{score.toFixed(1)} / 10</TableCell>
                      <TableCell className="text-right tabular-nums">{p.weight}%</TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {score.toFixed(1)} × {(p.weight / 100).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {contribution.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  )
                })}
                <TableRow>
                  <TableCell className="font-semibold">Overall KPI Score</TableCell>
                  <TableCell />
                  <TableCell className="text-right text-sm text-muted-foreground">100%</TableCell>
                  <TableCell />
                  <TableCell className="text-right text-base font-semibold tabular-nums">
                    {kpi.toFixed(2)} / 10
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
