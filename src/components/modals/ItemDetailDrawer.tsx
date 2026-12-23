import { useEffect, useState } from 'react'
import {
  Check,
  Edit3,
  Pause,
  Play,
  Receipt,
  Trash2,
  X,
} from 'lucide-react'
import type { OutflowItem, PaymentRecord } from '../../types/outflow'
import {
  formatDateShort,
  formatMoney,
  formatRelativeDue,
  getActiveMonthlyContribution,
  getCycleLabel,
  getEffectiveStatus,
  getTodayISO,
  rollForwardDueDate,
} from '../../utils/calculations'
import { StatusBadge } from '../ui/StatusBadge'

interface ItemDetailDrawerProps {
  item: OutflowItem | null
  payments: PaymentRecord[]
  onClose: () => void
  onEdit: (item: OutflowItem) => void
  onTogglePause: (item: OutflowItem) => void
  onDelete: (item: OutflowItem) => void
  onRecordPayment: (
    item: OutflowItem,
    details?: { amount: number; paidAt: string; note: string }
  ) => void
}

export function ItemDetailDrawer({
  item,
  payments,
  onClose,
  onEdit,
  onTogglePause,
  onDelete,
  onRecordPayment,
}: ItemDetailDrawerProps) {
  const [showPayForm, setShowPayForm] = useState(false)
  const [payAmount, setPayAmount] = useState('')
  const [payDate, setPayDate] = useState(getTodayISO())
  const [payNote, setPayNote] = useState('')

  useEffect(() => {
    if (!item) return
    setShowPayForm(false)
    setPayAmount(String(item.amount))
    setPayDate(getTodayISO())
    setPayNote('')
  }, [item])

  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  if (!item) return null

  const effectiveStatus = getEffectiveStatus(item)
  const itemPayments = payments
    .filter((p) => p.itemId === item.id)
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
  const monthlyContrib = getActiveMonthlyContribution(item)
  const nextAfterPay = rollForwardDueDate(item.nextDueDate, item.cycle)

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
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
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                {item.type === 'subscription' ? 'Subscription' : 'Life Admin'}
              </span>
              <StatusBadge status={effectiveStatus} />
            </div>
            <h2
              id="item-detail-title"
              className="mt-1 truncate text-lg font-bold"
              style={{ color: 'var(--ink-primary)' }}
            >
              {item.name}
            </h2>
            {item.provider && (
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {item.provider}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ol-btn-ghost -mr-1.5 p-1.5"
            aria-label="Close detail panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Core amount & schedule */}
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div
                  className="font-mono-num text-2xl font-bold"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {formatMoney(item.amount, item.currency)}
                </div>
                <div
                  className="mt-0.5 text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {getCycleLabel(item.cycle)} · {item.category}
                </div>
              </div>
              <div className="text-right">
                <div
                  className="text-xs font-semibold"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {formatDateShort(item.nextDueDate)}
                </div>
                <div
                  className="mt-0.5 text-xs"
                  style={{
                    color:
                      effectiveStatus === 'overdue'
                        ? 'var(--status-overdue-fg)'
                        : 'var(--ink-muted)',
                  }}
                >
                  {effectiveStatus === 'paused'
                    ? 'Paused — forecast excluded'
                    : effectiveStatus === 'expired'
                      ? 'Expired'
                      : formatRelativeDue(item.nextDueDate)}
                </div>
              </div>
            </div>

            <div
              className="mt-3 flex items-center justify-between border-t pt-3 text-xs"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              <span>Monthly forecast impact</span>
              <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {item.status === 'paused'
                  ? `${formatMoney(0, item.currency)} (paused)`
                  : item.status === 'expired'
                    ? `${formatMoney(0, item.currency)} (expired)`
                    : item.cycle === 'one_time'
                      ? 'One-time'
                      : `${formatMoney(monthlyContrib, item.currency)} / mo`}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2">
            {item.status !== 'expired' && (
              <button
                type="button"
                onClick={() => setShowPayForm((v) => !v)}
                className="ol-btn-primary flex-1"
              >
                <Check className="h-4 w-4" />
                <span>Record payment</span>
              </button>
            )}
            {item.status !== 'expired' && (
              <button
                type="button"
                onClick={() => onTogglePause(item)}
                className="ol-btn-secondary"
              >
                {item.status === 'paused' ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="ol-btn-secondary"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          </div>

          {/* Inline Record Payment panel */}
          {showPayForm && (
            <div
              className="rounded-xl border p-4 animate-fade-in"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--accent)',
              }}
            >
              <div
                className="text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Confirm payment details
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {item.cycle === 'one_time'
                  ? 'Recording this one-time payment will mark the item as expired/completed.'
                  : `Next due date will roll forward to ${formatDateShort(nextAfterPay)}.`}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="pay-amount"
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Amount ({item.currency})
                  </label>
                  <input
                    id="pay-amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    className="ol-input font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pay-date"
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Paid on
                  </label>
                  <input
                    id="pay-date"
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="ol-input font-mono-num"
                  />
                </div>
                <div className="col-span-2">
                  <label
                    htmlFor="pay-note"
                    className="mb-1 block text-[11px] font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Note (optional)
                  </label>
                  <input
                    id="pay-note"
                    type="text"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                    placeholder="Invoice # or card used"
                    className="ol-input"
                  />
                </div>
              </div>

              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPayForm(false)}
                  className="ol-btn-ghost text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const parsed = Number(payAmount)
                    onRecordPayment(item, {
                      amount: Number.isFinite(parsed) && parsed >= 0 ? parsed : item.amount,
                      paidAt: payDate || getTodayISO(),
                      note: payNote.trim(),
                    })
                    setShowPayForm(false)
                  }}
                  className="ol-btn-primary text-xs"
                >
                  Confirm &amp; roll due date
                </button>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="space-y-2.5 text-sm">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              Details
            </h3>
            <dl
              className="divide-y rounded-xl border text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex justify-between gap-4 px-3.5 py-2.5">
                <dt style={{ color: 'var(--ink-muted)' }}>Category</dt>
                <dd className="font-medium" style={{ color: 'var(--ink-primary)' }}>
                  {item.category}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-3.5 py-2.5">
                <dt style={{ color: 'var(--ink-muted)' }}>Provider</dt>
                <dd className="font-medium" style={{ color: 'var(--ink-primary)' }}>
                  {item.provider || '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-3.5 py-2.5">
                <dt style={{ color: 'var(--ink-muted)' }}>Reminder window</dt>
                <dd className="font-mono-num font-medium" style={{ color: 'var(--ink-primary)' }}>
                  {item.reminderDays} {item.reminderDays === 1 ? 'day' : 'days'} before due
                </dd>
              </div>
              <div className="px-3.5 py-2.5">
                <dt style={{ color: 'var(--ink-muted)' }}>Notes</dt>
                <dd
                  className="mt-1 whitespace-pre-wrap leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {item.notes || 'No notes added.'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Payment History */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Payment history ({itemPayments.length})
              </h3>
            </div>

            {itemPayments.length === 0 ? (
              <div
                className="rounded-xl border px-4 py-6 text-center text-xs"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-muted)',
                }}
              >
                <Receipt className="mx-auto mb-2 h-4.5 w-4.5 opacity-60" />
                No payments recorded for this item yet.
              </div>
            ) : (
              <div
                className="divide-y rounded-xl border"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {itemPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div
                        className="font-medium"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        Paid {formatDateShort(p.paidAt)}
                      </div>
                      {p.note && (
                        <div
                          className="truncate"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {p.note}
                        </div>
                      )}
                    </div>
                    <div
                      className="font-mono-num shrink-0 font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {formatMoney(p.amount, p.currency)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Danger Zone */}
        <div
          className="flex items-center justify-between border-t px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            Updated {formatDateShort(item.updatedAt.slice(0, 10))}
          </span>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="ol-btn-ghost text-xs"
            style={{ color: 'var(--status-overdue-fg)' }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete item</span>
          </button>
        </div>
      </aside>
    </div>
  )
}
