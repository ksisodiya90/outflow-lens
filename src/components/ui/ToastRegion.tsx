import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import type { ToastMessage } from '../../types/outflow'

interface ToastRegionProps {
  toasts: ToastMessage[]
  onDismiss: (id: string) => void
}

export function ToastRegion({ toasts, onDismiss }: ToastRegionProps) {
  if (toasts.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed right-4 top-16 z-[60] flex max-w-[calc(100vw-2rem)] flex-col gap-2 sm:max-w-sm"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'danger' || toast.tone === 'warning'
              ? AlertCircle
              : Info

        const iconColor =
          toast.tone === 'success'
            ? 'var(--status-active-dot)'
            : toast.tone === 'danger'
              ? 'var(--status-overdue-dot)'
              : toast.tone === 'warning'
                ? 'var(--status-expired-dot)'
                : 'var(--accent)'

        return (
          <div
            key={toast.id}
            className="surface-popover pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 text-sm animate-fade-in"
          >
            <Icon className="h-4 w-4 shrink-0" style={{ color: iconColor }} />
            <span className="flex-1 font-medium" style={{ color: 'var(--ink-primary)' }}>
              {toast.message}
            </span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="ol-btn-ghost -mr-1 p-1"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
