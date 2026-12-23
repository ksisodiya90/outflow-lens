import { useEffect } from 'react'
import { ArrowRight, CreditCard, FileCheck2, X } from 'lucide-react'
import type { ItemType } from '../../types/outflow'

interface AddNewChooserModalProps {
  open: boolean
  onClose: () => void
  onSelect: (type: ItemType) => void
}

export function AddNewChooserModal({
  open,
  onClose,
  onSelect,
}: AddNewChooserModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-chooser-title"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="surface-modal relative z-10 w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-chooser-title"
              className="text-lg font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Add new item
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              Choose what you want to track in Outflow Lens.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ol-btn-ghost -mr-1.5 -mt-1.5 p-1.5"
            aria-label="Close chooser"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-3">
          <button
            type="button"
            onClick={() => onSelect('subscription')}
            className="group flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent)'
              e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)'
              e.currentTarget.style.backgroundColor = 'var(--bg-surface)'
            }}
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-soft-text)',
              }}
            >
              <CreditCard className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Subscription
              </div>
              <div
                className="mt-0.5 text-xs leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Recurring software, media, hosting, memberships, and utilities.
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: 'var(--ink-muted)' }}
            />
          </button>

          <button
            type="button"
            onClick={() => onSelect('life_admin')}
            className="group flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent)'
              e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-subtle)'
              e.currentTarget.style.backgroundColor = 'var(--bg-surface)'
            }}
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--ink-primary)',
              }}
            >
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Life Admin
              </div>
              <div
                className="mt-0.5 text-xs leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Insurance policies, passports, vehicle renewals, leases, and tax deadlines.
              </div>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: 'var(--ink-muted)' }}
            />
          </button>
        </div>
      </div>
    </div>
  )
}
