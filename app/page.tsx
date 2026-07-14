'use client'

import { BarChart3, Building2, Eye, EyeOff, Lock, Mail, ShieldCheck, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const ROLE_ROUTES: Record<string, string> = {
  employee: '/dashboard/employee',
  manager: '/dashboard/manager',
  hod: '/dashboard/manager',
  hr: '/dashboard/hr',
  ceo: '/dashboard/ceo',
}

export default function LoginPage() {
  const router = useRouter()
  const [role, setRole] = useState('employee')
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    router.push(ROLE_ROUTES[role] ?? '/dashboard/employee')
  }

  return (
    <main className="flex min-h-svh">
      {/* Brand panel */}
      <div className="hidden flex-1 flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary-foreground/10">
            <BarChart3 className="size-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-semibold">Enhanced KPI Management System</span>
            <span className="text-sm text-primary-foreground/70">Enterprise HRMS Suite</span>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <h1 className="max-w-md text-3xl font-semibold leading-tight text-balance">
            One unified KPI score. Five measurable performance parameters.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-primary-foreground/75 text-pretty">
            Evaluate employees fairly across Open Points, Attendance, Quantity of Work,
            Quality of Work and Business Loss — consolidated into a single score out of 10
            with Green, Amber and Red classification.
          </p>
          <div className="flex flex-col gap-3">
            {[
              { icon: ShieldCheck, text: 'Role-based dashboards for Employee, Manager, HOD, HR and CEO' },
              { icon: Users, text: 'Configurable weightages managed by HR' },
              { icon: Building2, text: 'Department, branch and company-level analytics' },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-sm text-primary-foreground/85">
                <f.icon className="size-4 shrink-0" aria-hidden="true" />
                {f.text}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-primary-foreground/55">
          © 2026 Enterprise HRMS. Internal prototype for CEO presentation.
        </p>
      </div>

      {/* Login form */}
      <div className="flex flex-1 items-center justify-center bg-background p-6">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-1.5">
            <div className="mb-3 flex size-11 items-center justify-center rounded-lg bg-primary lg:hidden">
              <BarChart3 className="size-5 text-primary-foreground" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-semibold">Sign in</h2>
            <p className="text-sm text-muted-foreground">
              Access your KPI dashboard with your HRMS credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Work email</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Mail aria-hidden="true" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    defaultValue="rahul.sharma@company.com"
                    autoComplete="email"
                  />
                </InputGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Lock aria-hidden="true" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    defaultValue="prototype"
                    autoComplete="current-password"
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor="role">Sign in as</FieldLabel>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="role" className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="employee">Employee</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="hod">HOD</SelectItem>
                      <SelectItem value="hr">HR</SelectItem>
                      <SelectItem value="ceo">CEO</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Prototype only — each role opens its own dashboard view.
                </FieldDescription>
              </Field>

              <Button type="submit" className="w-full">
                Sign in to dashboard
              </Button>
            </FieldGroup>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Trouble signing in? Contact your HR administrator.
          </p>
        </div>
      </div>
    </main>
  )
}
