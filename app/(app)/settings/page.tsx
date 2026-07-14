'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const ROLE_MATRIX = [
  { capability: 'View own KPI dashboard', employee: true, manager: true, hr: true, ceo: true },
  { capability: 'View team KPI scores', employee: false, manager: true, hr: true, ceo: true },
  { capability: 'Submit monthly evaluations', employee: false, manager: true, hr: false, ceo: false },
  { capability: 'View all departments', employee: false, manager: false, hr: true, ceo: true },
  { capability: 'Configure weightages', employee: false, manager: false, hr: true, ceo: true },
  { capability: 'Approve weightage changes', employee: false, manager: false, hr: false, ceo: true },
  { capability: 'Export company reports', employee: false, manager: true, hr: true, ceo: true },
]

const NOTIFICATION_DEFAULTS = [
  {
    key: 'monthly-score',
    label: 'Monthly score published',
    description: 'Notify employees when their monthly KPI score is finalized',
    on: true,
  },
  {
    key: 'red-alert',
    label: 'Red status alerts',
    description: 'Alert managers and HR when an employee drops to red status',
    on: true,
  },
  {
    key: 'pending-eval',
    label: 'Pending evaluation reminders',
    description: 'Remind managers 3 days before the evaluation deadline',
    on: true,
  },
  {
    key: 'loss-incident',
    label: 'Business loss incidents',
    description: 'Escalate incidents above the threshold to leadership immediately',
    on: true,
  },
  {
    key: 'weekly-digest',
    label: 'Weekly performance digest',
    description: 'Send department heads a weekly summary every Monday',
    on: false,
  },
]

export default function SettingsPage() {
  const [notifications, setNotifications] = useState(
    Object.fromEntries(NOTIFICATION_DEFAULTS.map((n) => [n.key, n.on])),
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Settings"
        description="System configuration, scoring cycle, roles and notifications"
      >
        <Button size="sm">Save Changes</Button>
      </PageHeader>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="scoring">Scoring Cycle</TabsTrigger>
          <TabsTrigger value="roles">Roles & Access</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Organization</CardTitle>
              <CardDescription>Basic organization and system details</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="max-w-lg">
                <Field>
                  <FieldLabel htmlFor="org-name">Organization name</FieldLabel>
                  <Input id="org-name" defaultValue="Acme Industries Pvt. Ltd." />
                </Field>
                <Field>
                  <FieldLabel htmlFor="fy-start">Financial year start</FieldLabel>
                  <Select defaultValue="april">
                    <SelectTrigger id="fy-start">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="april">April</SelectItem>
                        <SelectItem value="january">January</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    Used for annual KPI aggregation and appraisal cycles
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="currency">Reporting currency</FieldLabel>
                  <Select defaultValue="inr">
                    <SelectTrigger id="currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="inr">INR (₹)</SelectItem>
                        <SelectItem value="usd">USD ($)</SelectItem>
                        <SelectItem value="aed">AED (د.إ)</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    Applied to business loss amounts across all reports
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scoring cycle */}
        <TabsContent value="scoring" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Scoring Cycle</CardTitle>
              <CardDescription>
                Timing rules for monthly evaluation and publication
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="max-w-lg">
                <Field>
                  <FieldLabel htmlFor="eval-window">Manager evaluation window</FieldLabel>
                  <Select defaultValue="1-5">
                    <SelectTrigger id="eval-window">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="1-5">1st – 5th of following month</SelectItem>
                        <SelectItem value="1-7">1st – 7th of following month</SelectItem>
                        <SelectItem value="last-3">Last 3 days of the month</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="publish-day">Score publication day</FieldLabel>
                  <Select defaultValue="7">
                    <SelectTrigger id="publish-day">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="7">7th of every month</SelectItem>
                        <SelectItem value="10">10th of every month</SelectItem>
                        <SelectItem value="15">15th of every month</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    Employees see finalized scores on this day
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="green-threshold">Green threshold</FieldLabel>
                  <Input id="green-threshold" type="number" defaultValue="8.5" step="0.1" min="0" max="10" />
                  <FieldDescription>Scores at or above this value are Green</FieldDescription>
                </Field>
                <Field>
                  <FieldLabel htmlFor="amber-threshold">Amber threshold</FieldLabel>
                  <Input id="amber-threshold" type="number" defaultValue="6.5" step="0.1" min="0" max="10" />
                  <FieldDescription>
                    Scores at or above this value (but below Green) are Amber; below it, Red
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles */}
        <TabsContent value="roles" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Role Access Matrix</CardTitle>
              <CardDescription>
                Capabilities granted to each role in the KPI system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Capability</TableHead>
                    <TableHead className="text-center">Employee</TableHead>
                    <TableHead className="text-center">Manager</TableHead>
                    <TableHead className="text-center">HR</TableHead>
                    <TableHead className="text-center">CEO</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROLE_MATRIX.map((row) => (
                    <TableRow key={row.capability}>
                      <TableCell className="font-medium">{row.capability}</TableCell>
                      {(['employee', 'manager', 'hr', 'ceo'] as const).map((r) => (
                        <TableCell key={r} className="text-center">
                          {row[r] ? (
                            <Badge
                              variant="outline"
                              className="bg-success/12 text-success border-success/25"
                            >
                              Yes
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Rules</CardTitle>
              <CardDescription>
                Automated alerts sent by the KPI system
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col">
              {NOTIFICATION_DEFAULTS.map((n, i) => (
                <div key={n.key} className="flex flex-col">
                  {i > 0 && <Separator className="my-3" />}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium">{n.label}</span>
                      <span className="text-xs text-muted-foreground text-pretty">
                        {n.description}
                      </span>
                    </div>
                    <Switch
                      checked={notifications[n.key]}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, [n.key]: checked }))
                      }
                      aria-label={n.label}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
