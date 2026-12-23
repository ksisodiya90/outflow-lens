import { useEffect } from 'react'
import { Bell, Check, CheckCheck, ExternalLink, X } from 'lucide-react'
import type { OutflowItem } from '../../types/outflow'
import {
  formatDateCompact,
  formatMoney,
  formatRelativeDue,
  type ReminderEntry,
} from '../../utils/calculations'
import { StatusBadge } from '../ui/StatusBadge'

interface RemindersDrawerProps {
  open: boolean
  reminders: ReminderEntry[]
  onClose: () => void
  onSelectItem: (item: OutflowItem) => void
  onRecordPayment: (item: OutflowItem) => void
  onMarkRead: (key: string) => void
  onMarkAllRead: () => void
}

export function RemindersDrawer({
  open,
  reminders,
  onClose,
  onSelectItem,
  onRecordPayment,
  onMarkRead,
  onMarkAllRead,
}: RemindersDrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const unreadCount = reminders.filter((r) => !r.isRead).length

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminders-drawer-title"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l animate-fade-in"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <Bell className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
            <h2
              id="reminders-drawer-title"
              className="text-base font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Reminders
            </h2>
            {unreadCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-soft-text)',
                }}
              >
                {unreadCount} unread
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="ol-btn-ghost text-xs"
                title="Mark all reminders read"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ol-btn-ghost p-1.5"
              aria-label="Close reminders panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {reminders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--ink-muted)',
                }}
              >
                <Bell className="h-5 w-5" />
              </div>
              <p
                className="mt-3 text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Nothing due right now
              </p>
              <p
                className="mt-1 max-w-xs text-xs leading-relaxed"
                style={{ color: 'var(--ink-muted)' }}
              >
                Active items that are overdue or within their reminder window will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {reminders.map((rem) => (
                <div
                  key={rem.key}
                  className="rounded-xl border p-3.5 transition-colors"
                  style={{
                    backgroundColor: rem.isRead
                      ? 'var(--bg-surface)'
                      : 'var(--bg-surface-muted)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="truncate text-sm font-semibold"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {rem.item.name}
                        </span>
                        <StatusBadge status={rem.effectiveStatus} />
                      </div>
                      <p
                        className="mt-1 text-xs"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {formatRelativeDue(rem.item.nextDueDate)} ·{' '}
                        {formatDateCompact(rem.item.nextDueDate)}
                        {rem.item.provider ? ` · ${rem.item.provider}` : ''}
                      </p>
                    </div>
                    <span
                      className="font-mono-num shrink-0 text-sm font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {formatMoney(rem.item.amount, rem.item.currency)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRecordPayment(rem.item)}
                      className="ol-btn-primary py-1.5 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Record payment</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onSelectItem(rem.item)
                      }}
                      className="ol-btn-secondary py-1.5 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open</span>
                    </button>
                    {!rem.isRead && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(rem.key)}
                        className="ol-btn-ghost ml-auto py-1.5 text-xs"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
