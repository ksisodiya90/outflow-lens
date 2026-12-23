import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { ConfirmDialogState } from '../../types/outflow'

interface ConfirmDialogProps {
  dialog: ConfirmDialogState | null
  onClose: () => void
}

export function ConfirmDialog({ dialog, onClose }: ConfirmDialogProps) {
  useEffect(() => {
    if (!dialog) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dialog, onClose])

  if (!dialog) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="surface-modal relative z-10 w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor:
                  dialog.tone === 'danger'
                    ? 'var(--status-overdue-bg)'
                    : 'var(--accent-soft)',
                color:
                  dialog.tone === 'danger'
                    ? 'var(--status-overdue-fg)'
                    : 'var(--accent-soft-text)',
              }}
            >
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="confirm-dialog-title"
                className="text-base font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {dialog.title}
              </h2>
              <p
                className="mt-1.5 text-sm leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {dialog.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ol-btn-ghost -mr-1.5 -mt-1.5 p-1.5"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button type="button" onClick={onClose} className="ol-btn-secondary">
            {dialog.cancelLabel ?? 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => {
              dialog.onConfirm()
              onClose()
            }}
            className={
              dialog.tone === 'danger' ? 'ol-btn-danger' : 'ol-btn-primary'
            }
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
