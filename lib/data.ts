import {
  calculateKpi,
  getRagStatus,
  type ParameterScores,
  type RagStatus,
} from './kpi'
import { ATTENDANCE_LOGS, calculateAttendanceScore } from './attendance-data'

export interface Employee {
  id: string
  name: string
  initials: string
  designation: string
  department: string
  branch: string
  location: string
  manager: string
  joinDate: string
  email: string
  scores: ParameterScores
  kpi: number
  rag: RagStatus
  attendancePct: number
  tasksAssigned: number
  tasksCompleted: number
  tasksPending: number
  businessLossIncidents: number
  businessLossAmount: number
  managerRemarks: string
  strengths: string[]
  improvements: string[]
  monthlyKpi: { month: string; score: number }[]
  reviewStatus: 'Approved' | 'Pending Review' | 'In Progress'
}

export const DEPARTMENTS = [
  'Operations',
  'Sales',
  'Finance',
  'Logistics',
  'Customer Service',
  'IT',
] as const

export const BRANCHES = ['Mumbai HQ', 'Delhi', 'Bengaluru', 'Chennai'] as const

export const MONTHS = [
  'Aug 2025',
  'Sep 2025',
  'Oct 2025',
  'Nov 2025',
  'Dec 2025',
  'Jan 2026',
  'Feb 2026',
  'Mar 2026',
  'Apr 2026',
  'May 2026',
  'Jun 2026',
  'Jul 2026',
]

function trend(base: number, deltas: number[]): { month: string; score: number }[] {
  return MONTHS.slice(6).map((month, i) => ({
    month: month.split(' ')[0],
    score: Math.round(Math.min(10, Math.max(3, base + deltas[i])) * 10) / 10,
  }))
}

function buildEmployee(
  raw: Omit<Employee, 'kpi' | 'rag' | 'initials'>,
): Employee {
  const kpi = calculateKpi(raw.scores)
  return {
    ...raw,
    kpi,
    rag: getRagStatus(kpi),
    initials: raw.name
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join(''),
  }
}

export const EMPLOYEES: Employee[] = [
  buildEmployee({
    id: 'EMP-1042',
    name: 'Rahul Sharma',
    designation: 'Senior Operations Executive',
    department: 'Operations',
    branch: 'Mumbai HQ',
    location: 'Mumbai',
    manager: 'Priya Nair',
    joinDate: '12 Mar 2021',
    email: 'rahul.sharma@company.com',
    scores: { openPoints: 8.8, quality: 8.6, quantity: 8.2, attendance: calculateAttendanceScore(ATTENDANCE_LOGS), businessLoss: 8.0 },
    attendancePct: Math.round((calculateAttendanceScore(ATTENDANCE_LOGS) / 10) * 100),
    tasksAssigned: 48,
    tasksCompleted: 44,
    tasksPending: 4,
    businessLossIncidents: 1,
    businessLossAmount: 12000,
    managerRemarks:
      'Consistently delivers high-quality output. Closed 92% of open points this month. One minor shipment delay flagged under business loss — corrective action already in place.',
    strengths: ['Task completion discipline', 'Process accuracy', 'Team collaboration'],
    improvements: ['Reduce pending open points aging', 'Faster escalation of blockers'],
    monthlyKpi: trend(8.2, [-0.4, 0.1, -0.2, 0.3, 0.2, 0.4]),
    reviewStatus: 'Approved',
  }),
  buildEmployee({
    id: 'EMP-1087',
    name: 'Sneha Patel',
    designation: 'Sales Manager',
    department: 'Sales',
    branch: 'Mumbai HQ',
    location: 'Mumbai',
    manager: 'Vikram Mehta',
    joinDate: '02 Jul 2019',
    email: 'sneha.patel@company.com',
    scores: { openPoints: 9.4, quality: 9.2, quantity: 9.0, attendance: 9.8, businessLoss: 9.5 },
    attendancePct: 98,
    tasksAssigned: 36,
    tasksCompleted: 35,
    tasksPending: 1,
    businessLossIncidents: 0,
    businessLossAmount: 0,
    managerRemarks:
      'Outstanding quarter. Exceeded sales conversion targets and maintained zero business loss incidents.',
    strengths: ['Client relationship management', 'Target achievement', 'Zero-defect documentation'],
    improvements: ['Delegate routine follow-ups'],
    monthlyKpi: trend(9.0, [0.0, 0.2, -0.1, 0.2, 0.1, 0.3]),
    reviewStatus: 'Approved',
  }),
  buildEmployee({
    id: 'EMP-1123',
    name: 'Arjun Verma',
    designation: 'Logistics Coordinator',
    department: 'Logistics',
    branch: 'Delhi',
    location: 'Delhi',
    manager: 'Priya Nair',
    joinDate: '18 Jan 2022',
    email: 'arjun.verma@company.com',
    scores: { openPoints: 6.2, quality: 6.8, quantity: 7.0, attendance: 8.6, businessLoss: 6.5 },
    attendancePct: 86,
    tasksAssigned: 52,
    tasksCompleted: 38,
    tasksPending: 14,
    businessLossIncidents: 3,
    businessLossAmount: 86000,
    managerRemarks:
      'Task backlog growing — 14 open points pending beyond SLA. Two wrong shipments this month contributed to business loss. Improvement plan initiated.',
    strengths: ['Route optimization knowledge', 'Vendor coordination'],
    improvements: ['Open points closure rate', 'Shipment verification checks', 'Attendance consistency'],
    monthlyKpi: trend(7.4, [0.2, -0.3, -0.5, -0.4, -0.2, -0.3]),
    reviewStatus: 'In Progress',
  }),
  buildEmployee({
    id: 'EMP-1156',
    name: 'Meera Iyer',
    designation: 'Finance Analyst',
    department: 'Finance',
    branch: 'Bengaluru',
    location: 'Bengaluru',
    manager: 'Suresh Rao',
    joinDate: '25 Sep 2020',
    email: 'meera.iyer@company.com',
    scores: { openPoints: 9.0, quality: 9.4, quantity: 8.4, attendance: 9.2, businessLoss: 9.8 },
    attendancePct: 92,
    tasksAssigned: 40,
    tasksCompleted: 38,
    tasksPending: 2,
    businessLossIncidents: 0,
    businessLossAmount: 0,
    managerRemarks:
      'Audit score of 98% — best in the department. Invoice accuracy is exemplary.',
    strengths: ['Audit readiness', 'Invoice accuracy', 'Regulatory compliance'],
    improvements: ['Increase throughput on reconciliations'],
    monthlyKpi: trend(8.8, [0.1, 0.0, 0.2, 0.1, 0.3, 0.2]),
    reviewStatus: 'Approved',
  }),
  buildEmployee({
    id: 'EMP-1201',
    name: 'Karan Malhotra',
    designation: 'Customer Service Lead',
    department: 'Customer Service',
    branch: 'Delhi',
    location: 'Delhi',
    manager: 'Anita Desai',
    joinDate: '09 Nov 2021',
    email: 'karan.malhotra@company.com',
    scores: { openPoints: 5.4, quality: 5.8, quantity: 6.4, attendance: 7.8, businessLoss: 5.0 },
    attendancePct: 78,
    tasksAssigned: 60,
    tasksCompleted: 39,
    tasksPending: 21,
    businessLossIncidents: 4,
    businessLossAmount: 124000,
    managerRemarks:
      'Escalation volume high — 4 customer complaints escalated to management. Attendance below policy threshold. Performance improvement plan required.',
    strengths: ['Product knowledge', 'De-escalation skills'],
    improvements: ['Ticket resolution SLA', 'Attendance', 'Complaint prevention', 'Open points backlog'],
    monthlyKpi: trend(6.6, [0.0, -0.4, -0.6, -0.5, -0.6, -0.5]),
    reviewStatus: 'Pending Review',
  }),
  buildEmployee({
    id: 'EMP-1215',
    name: 'Divya Krishnan',
    designation: 'IT Support Engineer',
    department: 'IT',
    branch: 'Chennai',
    location: 'Chennai',
    manager: 'Rajesh Kumar',
    joinDate: '14 Feb 2023',
    email: 'divya.krishnan@company.com',
    scores: { openPoints: 8.4, quality: 8.0, quantity: 8.8, attendance: 9.0, businessLoss: 9.0 },
    attendancePct: 90,
    tasksAssigned: 74,
    tasksCompleted: 68,
    tasksPending: 6,
    businessLossIncidents: 0,
    businessLossAmount: 0,
    managerRemarks:
      'Highest ticket resolution count on the team. Quality steady; a few rework instances on complex tickets.',
    strengths: ['Ticket throughput', 'First-response time', 'Documentation'],
    improvements: ['Reduce rework on L2 tickets'],
    monthlyKpi: trend(8.2, [-0.2, 0.1, 0.2, 0.0, 0.3, 0.2]),
    reviewStatus: 'Approved',
  }),
  buildEmployee({
    id: 'EMP-1244',
    name: 'Amit Joshi',
    designation: 'Operations Executive',
    department: 'Operations',
    branch: 'Bengaluru',
    location: 'Bengaluru',
    manager: 'Priya Nair',
    joinDate: '30 May 2022',
    email: 'amit.joshi@company.com',
    scores: { openPoints: 7.2, quality: 7.6, quantity: 7.4, attendance: 8.8, businessLoss: 8.5 },
    attendancePct: 88,
    tasksAssigned: 45,
    tasksCompleted: 37,
    tasksPending: 8,
    businessLossIncidents: 1,
    businessLossAmount: 18000,
    managerRemarks:
      'Steady performer. Needs to close aging open points faster to move into the green band.',
    strengths: ['Reliability', 'SOP adherence'],
    improvements: ['Open points aging', 'Proactive communication'],
    monthlyKpi: trend(7.6, [0.1, -0.1, 0.2, 0.0, 0.1, 0.2]),
    reviewStatus: 'Pending Review',
  }),
  buildEmployee({
    id: 'EMP-1278',
    name: 'Priyanka Singh',
    designation: 'Sales Executive',
    department: 'Sales',
    branch: 'Chennai',
    location: 'Chennai',
    manager: 'Vikram Mehta',
    joinDate: '11 Aug 2023',
    email: 'priyanka.singh@company.com',
    scores: { openPoints: 8.0, quality: 8.4, quantity: 9.2, attendance: 9.4, businessLoss: 9.0 },
    attendancePct: 94,
    tasksAssigned: 42,
    tasksCompleted: 39,
    tasksPending: 3,
    businessLossIncidents: 0,
    businessLossAmount: 0,
    managerRemarks:
      'Highest order volume processed in the region this month. Strong upward trajectory.',
    strengths: ['Order processing volume', 'Customer conversion', 'Energy and drive'],
    improvements: ['Documentation completeness'],
    monthlyKpi: trend(8.0, [-0.3, 0.0, 0.3, 0.2, 0.4, 0.6]),
    reviewStatus: 'Approved',
  }),
]

export const CURRENT_EMPLOYEE = EMPLOYEES[0]

export function getEmployee(id: string): Employee | undefined {
  return EMPLOYEES.find((e) => e.id === id)
}

export const DEPARTMENT_STATS = DEPARTMENTS.map((dept) => {
  const members = EMPLOYEES.filter((e) => e.department === dept)
  const seed: Record<string, { avg: number; count: number; attendance: number; loss: number }> = {
    Operations: { avg: 8.1, count: 42, attendance: 92, loss: 145000 },
    Sales: { avg: 8.7, count: 35, attendance: 95, loss: 62000 },
    Finance: { avg: 8.9, count: 18, attendance: 94, loss: 8000 },
    Logistics: { avg: 6.9, count: 28, attendance: 87, loss: 310000 },
    'Customer Service': { avg: 6.4, count: 31, attendance: 84, loss: 265000 },
    IT: { avg: 8.4, count: 22, attendance: 91, loss: 15000 },
  }
  const s = seed[dept]
  return {
    department: dept,
    avgKpi: s.avg,
    headcount: s.count,
    attendance: s.attendance,
    businessLoss: s.loss,
    rag: getRagStatus(s.avg),
    sampleMembers: members,
  }
})

export const BRANCH_STATS = [
  { branch: 'Mumbai HQ', avgKpi: 8.5, headcount: 68, attendance: 94, businessLoss: 180000 },
  { branch: 'Delhi', avgKpi: 7.2, headcount: 45, attendance: 88, businessLoss: 340000 },
  { branch: 'Bengaluru', avgKpi: 8.3, headcount: 38, attendance: 92, businessLoss: 95000 },
  { branch: 'Chennai', avgKpi: 8.0, headcount: 25, attendance: 91, businessLoss: 190000 },
]

export const COMPANY_MONTHLY = [
  { month: 'Feb', kpi: 7.6, attendance: 90, productivity: 7.4, quality: 7.8, businessLoss: 920000 },
  { month: 'Mar', kpi: 7.8, attendance: 91, productivity: 7.6, quality: 7.9, businessLoss: 860000 },
  { month: 'Apr', kpi: 7.7, attendance: 89, productivity: 7.7, quality: 8.0, businessLoss: 905000 },
  { month: 'May', kpi: 8.0, attendance: 92, productivity: 7.9, quality: 8.1, businessLoss: 780000 },
  { month: 'Jun', kpi: 8.1, attendance: 92, productivity: 8.1, quality: 8.2, businessLoss: 710000 },
  { month: 'Jul', kpi: 8.2, attendance: 93, productivity: 8.2, quality: 8.4, businessLoss: 805000 },
]

export const RAG_DISTRIBUTION = [
  { status: 'Green', count: 98, fill: 'var(--color-success)' },
  { status: 'Amber', count: 61, fill: 'var(--color-warning)' },
  { status: 'Red', count: 17, fill: 'var(--color-destructive)' },
]

export const TOTAL_EMPLOYEES = 176

export const BUSINESS_LOSS_CATEGORIES = [
  { category: 'Wrong Shipment', incidents: 14, amount: 420000 },
  { category: 'Wrong Invoice', incidents: 8, amount: 96000 },
  { category: 'Customer Complaint', incidents: 22, amount: 180000 },
  { category: 'Operational Delay', incidents: 17, amount: 84000 },
  { category: 'Financial Loss', incidents: 3, amount: 25000 },
]

export function formatINR(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)}K`
  return `₹${amount}`
}
