export type RagStatus = 'green' | 'amber' | 'red'

export interface Weightages {
  openPoints: number
  quality: number
  quantity: number
  attendance: number
  businessLoss: number
}

export const DEFAULT_WEIGHTAGES: Weightages = {
  openPoints: 30,
  quality: 25,
  quantity: 20,
  attendance: 15,
  businessLoss: 10,
}

export const RAG_THRESHOLDS = {
  green: 8.5,
  amber: 6.5,
}

export interface ParameterScores {
  openPoints: number
  quality: number
  quantity: number
  attendance: number
  businessLoss: number
}

export function calculateKpi(
  scores: ParameterScores,
  weights: Weightages = DEFAULT_WEIGHTAGES,
): number {
  const total =
    scores.openPoints * (weights.openPoints / 100) +
    scores.quality * (weights.quality / 100) +
    scores.quantity * (weights.quantity / 100) +
    scores.attendance * (weights.attendance / 100) +
    scores.businessLoss * (weights.businessLoss / 100)
  return Math.round(total * 100) / 100
}

export function getRagStatus(score: number): RagStatus {
  if (score >= RAG_THRESHOLDS.green) return 'green'
  if (score >= RAG_THRESHOLDS.amber) return 'amber'
  return 'red'
}

export const RAG_LABELS: Record<RagStatus, string> = {
  green: 'Excellent Performance',
  amber: 'Needs Monitoring',
  red: 'Needs Immediate Attention',
}

export const PARAMETER_LABELS: Record<keyof ParameterScores, string> = {
  openPoints: 'Open Points',
  quality: 'Quality of Work',
  quantity: 'Quantity of Work',
  attendance: 'Attendance',
  businessLoss: 'Business Loss',
}
