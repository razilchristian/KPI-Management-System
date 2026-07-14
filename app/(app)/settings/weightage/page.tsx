'use client'

import { AlertTriangle, CheckCircle2, RotateCcw, Save } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '@/components/page-header'
import { RagBadge } from '@/components/kpi/rag-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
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
  calculateKpi,
  DEFAULT_WEIGHTAGES,
  getRagStatus,
  PARAMETER_LABELS,
  type Weightages,
} from '@/lib/kpi'

const PARAM_KEYS = Object.keys(DEFAULT_WEIGHTAGES) as (keyof Weightages)[]

const PARAM_HINTS: Record<keyof Weightages, string> = {
  openPoints: 'Task closure discipline — recommended highest weight',
  quality: 'Accuracy, rework and audit outcomes',
  quantity: 'Output volume against target',
  attendance: 'Presence and punctuality',
  businessLoss: 'Financial impact of errors and delays',
}

export default function WeightagePage() {
  const [weights, setWeights] = useState<Weightages>({ ...DEFAULT_WEIGHTAGES })
  const [saved, setSaved] = useState(false)

  const total = PARAM_KEYS.reduce((s, k) => s + weights[k], 0)
  const valid = total === 100

  function setWeight(key: keyof Weightages, value: number) {
    setSaved(false)
    setWeights((w) => ({ ...w, [key]: value }))
  }

  function reset() {
    setWeights({ ...DEFAULT_WEIGHTAGES })
    setSaved(false)
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Weightage Configuration"
        description="Adjust parameter weightages used in the KPI formula — changes apply to the next scoring cycle"
      >
        <Button variant="outline" size="sm" onClick={reset}>
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Reset to Default
        </Button>
        <Button size="sm" disabled={!valid} onClick={() => setSaved(true)}>
          <Save data-icon="inline-start" aria-hidden="true" />
          Save Configuration
        </Button>
      </PageHeader>

      {!valid && (
        <Alert variant="destructive" className="mb-4">
          <AlertTriangle aria-hidden="true" />
          <AlertTitle>Weightages must total 100%</AlertTitle>
          <AlertDescription>
            Current total is {total}%. Adjust the sliders so all parameters sum to exactly 100%.
          </AlertDescription>
        </Alert>
      )}
      {saved && valid && (
        <Alert className="mb-4 border-success/30 bg-success/10 text-success">
          <CheckCircle2 aria-hidden="true" />
          <AlertTitle>Configuration saved</AlertTitle>
          <AlertDescription className="text-success/80">
            New weightages will apply from the August 2026 scoring cycle. All managers will be notified.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Sliders */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Parameter Weightages</CardTitle>
            <CardDescription>
              Drag to adjust each parameter&apos;s contribution to the overall KPI score
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {PARAM_KEYS.map((key) => (
              <div key={key} className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{PARAMETER_LABELS[key]}</span>
                    <span className="text-xs text-muted-foreground">{PARAM_HINTS[key]}</span>
                  </div>
                  <Badge variant="secondary" className="tabular-nums">
                    {weights[key]}%
                  </Badge>
                </div>
                <Slider
                  value={[weights[key]]}
                  onValueChange={([v]) => setWeight(key, v)}
                  min={0}
                  max={60}
                  step={5}
                  aria-label={`${PARAMETER_LABELS[key]} weightage`}
                />
              </div>
            ))}
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Total</span>
              <Badge
                variant="outline"
                className={
                  valid
                    ? 'bg-success/12 text-success border-success/25 tabular-nums'
                    : 'bg-destructive/10 text-destructive border-destructive/25 tabular-nums'
                }
              >
                {total}%
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Live impact preview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Live Impact Preview</CardTitle>
            <CardDescription>
              How current employees&apos; scores would change under this configuration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead className="text-right">Current</TableHead>
                    <TableHead className="text-right">New</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {EMPLOYEES.slice(0, 6).map((e) => {
                    const newKpi = valid ? calculateKpi(e.scores, weights) : e.kpi
                    const delta = Math.round((newKpi - e.kpi) * 100) / 100
                    return (
                      <TableRow key={e.id}>
                        <TableCell>
                          <span className="font-medium">{e.name.split(' ')[0]}</span>
                          <span className="ml-1 text-xs text-muted-foreground">
                            {e.name.split(' ')[1]}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {e.kpi.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {newKpi.toFixed(2)}
                          {delta !== 0 && (
                            <span
                              className={
                                delta > 0
                                  ? 'ml-1 text-xs text-success'
                                  : 'ml-1 text-xs text-destructive'
                              }
                            >
                              {delta > 0 ? '+' : ''}
                              {delta.toFixed(2)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <RagBadge status={getRagStatus(newKpi)} />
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

      {/* Governance note */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Change Governance</CardTitle>
          <CardDescription>Audit trail of weightage revisions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Effective From</TableHead>
                  <TableHead>Changed By</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead className="text-right">Approval</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">Apr 2026</TableCell>
                  <TableCell>Anita Desai (HR)</TableCell>
                  <TableCell className="text-muted-foreground">
                    Open Points raised 25% → 30%, Quantity reduced 25% → 20%
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="bg-success/12 text-success border-success/25">
                      CEO Approved
                    </Badge>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">Jan 2026</TableCell>
                  <TableCell>Rajiv Menon (CEO)</TableCell>
                  <TableCell className="text-muted-foreground">
                    Business Loss introduced as 5th parameter at 10%
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="bg-success/12 text-success border-success/25">
                      CEO Approved
                    </Badge>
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
