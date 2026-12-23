import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import {
  BILLING_CYCLES,
  CURRENCIES,
  LIFE_ADMIN_CATEGORIES,
  SUBSCRIPTION_CATEGORIES,
} from '../../theme/tokens'
import type {
  BillingCycle,
  CurrencyCode,
  ItemType,
  OutflowItem,
  StoredStatus,
} from '../../types/outflow'
import { getTodayISO } from '../../utils/calculations'

export interface ItemFormValues {
  type: ItemType
  name: string
  provider: string
  category: string
  amount: number
  currency: CurrencyCode
  cycle: BillingCycle
  nextDueDate: string
  status: StoredStatus
  reminderDays: number
  notes: string
}

interface ItemFormModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initialType: ItemType
  defaultCurrency: CurrencyCode
  defaultDueDate?: string
  editingItem?: OutflowItem | null
  onClose: () => void
  onSubmit: (values: ItemFormValues) => void
}

export function ItemFormModal({
  open,
  mode,
  initialType,
  defaultCurrency,
  defaultDueDate,
  editingItem,
  onClose,
  onSubmit,
}: ItemFormModalProps) {
  const [type, setType] = useState<ItemType>(initialType)
  const [name, setName] = useState('')
  const [provider, setProvider] = useState('')
  const [category, setCategory] = useState('')
  const [customCategory, setCustomCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState<CurrencyCode>(defaultCurrency)
  const [cycle, setCycle] = useState<BillingCycle>('monthly')
  const [nextDueDate, setNextDueDate] = useState(defaultDueDate || getTodayISO())
  const [status, setStatus] = useState<StoredStatus>('active')
  const [reminderDays, setReminderDays] = useState('7')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    if (mode === 'edit' && editingItem) {
      setType(editingItem.type)
      setName(editingItem.name)
      setProvider(editingItem.provider)
      const presets =
        editingItem.type === 'subscription'
          ? SUBSCRIPTION_CATEGORIES
          : LIFE_ADMIN_CATEGORIES
      if (presets.includes(editingItem.category)) {
        setCategory(editingItem.category)
        setCustomCategory('')
      } else {
        setCategory('__custom__')
        setCustomCategory(editingItem.category)
      }
      setAmount(String(editingItem.amount))
      setCurrency(editingItem.currency)
      setCycle(editingItem.cycle)
      setNextDueDate(editingItem.nextDueDate)
      setStatus(editingItem.status)
      setReminderDays(String(editingItem.reminderDays ?? 7))
      setNotes(editingItem.notes)
    } else {
      const targetType = initialType
      setType(targetType)
      setName('')
      setProvider('')
      setCategory(
        targetType === 'subscription'
          ? SUBSCRIPTION_CATEGORIES[0]
          : LIFE_ADMIN_CATEGORIES[0]
      )
      setCustomCategory('')
      setAmount('')
      setCurrency(defaultCurrency)
      setCycle(targetType === 'subscription' ? 'monthly' : 'annual')
      setNextDueDate(defaultDueDate || getTodayISO())
      setStatus('active')
      setReminderDays(targetType === 'subscription' ? '7' : '14')
      setNotes('')
    }
  }, [open, mode, editingItem, initialType, defaultCurrency, defaultDueDate])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const categoryOptions =
    type === 'subscription' ? SUBSCRIPTION_CATEGORIES : LIFE_ADMIN_CATEGORIES

  const handleTypeChange = (nextType: ItemType) => {
    setType(nextType)
    const nextPresets =
      nextType === 'subscription' ? SUBSCRIPTION_CATEGORIES : LIFE_ADMIN_CATEGORIES
    if (!nextPresets.includes(category) && category !== '__custom__') {
      setCategory(nextPresets[0])
    }
    if (mode === 'create') {
      setCycle(nextType === 'subscription' ? 'monthly' : 'annual')
      setReminderDays(nextType === 'subscription' ? '7' : '14')
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Please enter a name for this item.')
      return
    }
    const parsedAmount = amount.trim() === '' ? 0 : Number(amount)
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setError('Amount must be zero or a positive number.')
      return
    }
    if (!nextDueDate) {
      setError('Please pick a next due date.')
      return
    }
    const resolvedCategory =
      category === '__custom__' ? customCategory.trim() || 'Other' : category
    const parsedReminder = Math.max(0, Math.round(Number(reminderDays) || 0))

    onSubmit({
      type,
      name: trimmedName,
      provider: provider.trim(),
      category: resolvedCategory,
      amount: parsedAmount,
      currency,
      cycle,
      nextDueDate,
      status,
      reminderDays: parsedReminder,
      notes: notes.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-form-title"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="surface-modal relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden animate-fade-in">
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2
              id="item-form-title"
              className="text-base font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              {mode === 'edit'
                ? `Edit ${type === 'subscription' ? 'subscription' : 'life admin item'}`
                : `Add ${type === 'subscription' ? 'subscription' : 'life admin item'}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ol-btn-ghost -mr-1.5 p-1.5"
            aria-label="Close form"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4">
          {error && (
            <div
              className="mb-4 rounded-lg px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: 'var(--status-overdue-bg)',
                color: 'var(--status-overdue-fg)',
              }}
              role="alert"
            >
              {error}
            </div>
          )}

          {/* Type switch */}
          <div className="mb-4">
            <span
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Item type
            </span>
            <div
              className="grid grid-cols-2 gap-1 rounded-lg p-1"
              style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            >
              {(
                [
                  { id: 'subscription', label: 'Subscription' },
                  { id: 'life_admin', label: 'Life Admin' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleTypeChange(opt.id)}
                  className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor:
                      type === opt.id ? 'var(--bg-surface)' : 'transparent',
                    color:
                      type === opt.id
                        ? 'var(--ink-primary)'
                        : 'var(--ink-secondary)',
                    boxShadow: type === opt.id ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="item-name"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Name *
              </label>
              <input
                id="item-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  type === 'subscription'
                    ? 'e.g., iCloud+, Figma Professional, Spotify'
                    : 'e.g., Car Insurance, Passport Renewal, Rent'
                }
                className="ol-input"
              />
            </div>

            <div>
              <label
                htmlFor="item-provider"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Provider
              </label>
              <input
                id="item-provider"
                type="text"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder={
                  type === 'subscription' ? 'e.g., Apple, AWS' : 'e.g., State Farm, DMV'
                }
                className="ol-input"
              />
            </div>

            <div>
              <label
                htmlFor="item-category"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Category
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="ol-input"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom__">Custom category...</option>
              </select>
            </div>

            {category === '__custom__' && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="item-custom-category"
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  Custom category name
                </label>
                <input
                  id="item-custom-category"
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter category name"
                  className="ol-input"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="item-amount"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Amount
              </label>
              <input
                id="item-amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="ol-input font-mono-num"
              />
            </div>

            <div>
              <label
                htmlFor="item-currency"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Currency
              </label>
              <select
                id="item-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="ol-input"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol}) — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-cycle"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Cycle
              </label>
              <select
                id="item-cycle"
                value={cycle}
                onChange={(e) => setCycle(e.target.value as BillingCycle)}
                className="ol-input"
              >
                {BILLING_CYCLES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-due-date"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Next due date *
              </label>
              <input
                id="item-due-date"
                type="date"
                required
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="ol-input font-mono-num"
              />
            </div>

            <div>
              <label
                htmlFor="item-status"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Status
              </label>
              <select
                id="item-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StoredStatus)}
                className="ol-input"
              >
                <option value="active">Active</option>
                <option value="paused">Paused (excluded from forecast)</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="item-reminder-days"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Remind before (days)
              </label>
              <input
                id="item-reminder-days"
                type="number"
                min="0"
                max="365"
                value={reminderDays}
                onChange={(e) => setReminderDays(e.target.value)}
                className="ol-input font-mono-num"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="item-notes"
                className="mb-1 block text-xs font-semibold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Notes
              </label>
              <textarea
                id="item-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Account email, policy number, cancellation instructions..."
                className="ol-input resize-none"
              />
            </div>
          </div>

          <div
            className="mt-5 flex items-center justify-end gap-2.5 border-t pt-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button type="button" onClick={onClose} className="ol-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="ol-btn-primary">
              {mode === 'edit' ? 'Save changes' : 'Save item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
