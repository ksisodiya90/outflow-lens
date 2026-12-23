import type { EffectiveStatus } from '../../types/outflow'

const LABELS: Record<EffectiveStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  overdue: 'Overdue',
  expired: 'Expired',
}

interface StatusBadgeProps {
  status: EffectiveStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className="status-pill" data-status={status}>
      <span className="status-dot" aria-hidden="true" />
      <span>{LABELS[status]}</span>
    </span>
  )
}
