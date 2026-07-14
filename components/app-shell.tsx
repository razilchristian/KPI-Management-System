'use client'

import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calculator,
  ChevronsUpDown,
  FileBarChart,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  UserCircle,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

const ROLES = [
  { key: 'employee', label: 'Employee', name: 'Rahul Sharma', sub: 'Sr. Operations Executive' },
  { key: 'manager', label: 'Manager', name: 'Priya Nair', sub: 'Operations Manager' },
  { key: 'hr', label: 'HR', name: 'Anita Desai', sub: 'HR Business Partner' },
  { key: 'ceo', label: 'CEO', name: 'Rajiv Menon', sub: 'Chief Executive Officer' },
] as const

const NAV = [
  {
    group: 'Dashboards',
    items: [
      { href: '/dashboard/employee', label: 'Employee', icon: LayoutDashboard },
      { href: '/dashboard/manager', label: 'Manager', icon: Users },
      { href: '/dashboard/hr', label: 'HR', icon: Briefcase },
      { href: '/dashboard/ceo', label: 'CEO', icon: Building2 },
    ],
  },
  {
    group: 'KPI',
    items: [
      { href: '/kpi/calculation', label: 'KPI Calculation', icon: Calculator },
      { href: '/kpi/EMP-1042', label: 'KPI Details', icon: Gauge },
      { href: '/employees/EMP-1042', label: 'Employee Profile', icon: UserCircle },
    ],
  },
  {
    group: 'Insights',
    items: [{ href: '/reports', label: 'Reports & Analytics', icon: FileBarChart }],
  },
  {
    group: 'Configuration',
    items: [
      { href: '/settings/weightage', label: 'Weightage Config', icon: SlidersHorizontal },
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]

function currentRole(pathname: string) {
  const match = ROLES.find((r) => pathname.startsWith(`/dashboard/${r.key}`))
  return match ?? ROLES[0]
}

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-5 px-3 py-4" aria-label="Main navigation">
      {NAV.map((group) => (
        <div key={group.group} className="flex flex-col gap-1">
          <span className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {group.group}
          </span>
          {group.items.map((item) => {
            const active =
              item.href === pathname ||
              (item.href.startsWith('/kpi/EMP') && pathname.startsWith('/kpi/EMP')) ||
              (item.href.startsWith('/employees') && pathname.startsWith('/employees'))
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors',
                  active
                    ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/60',
                )}
                aria-current={active ? 'page' : undefined}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5 px-5 py-4">
      <div className="flex size-8 items-center justify-center rounded-md bg-primary">
        <BarChart3 className="size-4 text-primary-foreground" aria-hidden="true" />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-sm font-semibold">KPI System</span>
        <span className="text-[11px] text-muted-foreground">Enterprise HRMS</span>
      </div>
    </div>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const role = currentRole(pathname)

  return (
    <div className="flex min-h-svh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[228px] flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <BrandMark />
        <ScrollArea className="flex-1">
          <SidebarNav pathname={pathname} />
        </ScrollArea>
        <div className="border-t border-sidebar-border p-3">
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground"
            onClick={() => router.push('/')}
          >
            <LogOut data-icon="inline-start" aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:pl-[228px]">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card px-4 md:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'md:hidden' })}>
              <Menu aria-hidden="true" />
              <span className="sr-only">Open navigation</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-[260px] p-0 flex flex-col">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <BrandMark />
              <ScrollArea className="flex-1">
                <SidebarNav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
              </ScrollArea>
              <div className="border-t border-sidebar-border p-3">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground"
                  onClick={() => {
                    setMobileOpen(false)
                    router.push('/')
                  }}
                >
                  <LogOut data-icon="inline-start" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          <InputGroup className="hidden max-w-64 sm:flex">
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search employees, reports..." />
          </InputGroup>

          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => router.push('/')} aria-label="Sign out">
              <LogOut aria-hidden="true" />
            </Button>

            <Button variant="ghost" size="icon" className="relative">
              <Bell aria-hidden="true" />
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" aria-hidden="true" />
              <span className="sr-only">Notifications</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 gap-2 px-2">
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                      {role.name.split(' ').map((p) => p[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden flex-col items-start leading-tight lg:flex">
                    <span className="text-xs font-medium">{role.name}</span>
                    <span className="text-[10px] text-muted-foreground">{role.sub}</span>
                  </div>
                  <Badge variant="secondary" className="hidden sm:inline-flex">
                    {role.label}
                  </Badge>
                  <ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Switch role view</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {ROLES.map((r) => (
                    <DropdownMenuItem
                      key={r.key}
                      onSelect={() => router.push(`/dashboard/${r.key}`)}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm">{r.name}</span>
                        <span className="text-xs text-muted-foreground">{r.label} view</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={() => router.push('/')}>
                    <LogOut aria-hidden="true" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
