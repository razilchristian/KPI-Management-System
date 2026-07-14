export interface AttendanceRecord {
  date: string
  day: string
  inTime: string
  outTime: string
  lateBy: string
  earlyIn: string
  earlyOut: string
  hours: string
  status: 'present' | 'Late' | 'incomplete' | string
}

export const ATTENDANCE_LOGS: AttendanceRecord[] = [
  { date: '14 Jul 2026', day: 'Tue', inTime: '10:00 AM', outTime: '--', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '0h 00m', status: 'present' },
  { date: '13 Jul 2026', day: 'Mon', inTime: '09:38 AM', outTime: '07:06 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 29m', status: 'present' },
  { date: '11 Jul 2026', day: 'Sat', inTime: '10:00 AM', outTime: '03:17 PM', lateBy: '--', earlyIn: '--', earlyOut: '3h 42m', hours: '5h 17m', status: 'present' },
  { date: '10 Jul 2026', day: 'Fri', inTime: '09:54 AM', outTime: '07:14 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 20m', status: 'present' },
  { date: '09 Jul 2026', day: 'Thu', inTime: '10:21 AM', outTime: '07:20 PM', lateBy: '0h 21m', earlyIn: '--', earlyOut: '--', hours: '8h 58m', status: 'Late' },
  { date: '08 Jul 2026', day: 'Wed', inTime: '09:51 AM', outTime: '07:11 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 20m', status: 'present' },
  { date: '07 Jul 2026', day: 'Tue', inTime: '09:45 AM', outTime: '07:25 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 40m', status: 'present' },
  { date: '06 Jul 2026', day: 'Mon', inTime: '10:06 AM', outTime: '07:07 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 01m', status: 'present' },
  { date: '04 Jul 2026', day: 'Sat', inTime: '09:47 AM', outTime: '07:02 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 15m', status: 'present' },
  { date: '03 Jul 2026', day: 'Fri', inTime: '09:45 AM', outTime: '07:27 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 42m', status: 'present' },
  { date: '02 Jul 2026', day: 'Thu', inTime: '09:58 AM', outTime: '07:07 PM', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '9h 10m', status: 'present' },
  { date: '01 Jul 2026', day: 'Wed', inTime: '09:42 AM', outTime: '--', lateBy: '--', earlyIn: '--', earlyOut: '--', hours: '0h 00m', status: 'incomplete' },
]

export function calculateAttendanceScore(records: AttendanceRecord[]): number {
  if (records.length === 0) return 10
  
  // Assuming 12 working days from July 1st to July 14th
  const TOTAL_WORKING_DAYS = 12

  let points = 0
  for (const r of records) {
    const status = r.status.toLowerCase()
    if (status === 'present') {
      points += 1
    } else if (status === 'late') {
      points += 0.5
    } else if (status === 'incomplete') {
      points += 0
    }
  }

  const score = (points / TOTAL_WORKING_DAYS) * 10
  return Math.round(score * 10) / 10
}
