import { useEffect, useMemo } from 'react'
import { PauseCircle, X } from 'lucide-react'
import type { CurrencyCode, OutflowItem } from '../../types/outflow'
import {
  convertCurrency,
  formatMoney,
  getActiveMonthlyContribution,
  getMonthlyEquivalent,
} from '../../utils/calculations'

interface MonthlyEstimateDialogProps {
  open: boolean
  items: OutflowItem[]
  displayCurrency: CurrencyCode
  onClose: () => void
}

export function MonthlyEstimateDialog({
  open,
  items,
  displayCurrency,
  onClose,
}: MonthlyEstimateDialogProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const breakdown = useMemo(() => {
    let subMonthly = 0
    let adminMonthly = 0
    let pausedMonthly = 0
    let activeRecurringCount = 0
    let pausedCount = 0
    const currenciesUsed = new Set<CurrencyCode>()
    const byCategory = new Map<string, number>()

    for (const item of items) {
      currenciesUsed.add(item.currency)
      if (item.status === 'active' && item.cycle !== 'one_time') {
        const monthly = convertCurrency(
          getActiveMonthlyContribution(item),
          item.currency,
          displayCurrency
        )
        activeRecurringCount++
        if (item.type === 'subscription') subMonthly += monthly
        else adminMonthly += monthly
        byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + monthly)
      } else if (item.status === 'paused' && item.cycle !== 'one_time') {
        pausedCount++
        pausedMonthly += convertCurrency(
          getMonthlyEquivalent(item.amount, item.cycle),
          item.currency,
          displayCurrency
        )
      }
    }

    const totalMonthly = subMonthly + adminMonthly
    const categories = Array.from(byCategory.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)

    return {
      subMonthly,
      adminMonthly,
      totalMonthly,
      annualRunRate: totalMonthly * 12,
      pausedMonthly,
      pausedCount,
      activeRecurringCount,
      hasMultipleCurrencies:
        currenciesUsed.size > 1 ||
        (currenciesUsed.size === 1 && !currenciesUsed.has(displayCurrency)),
      categories,
    }
  }, [items, displayCurrency])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="monthly-estimate-title"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="surface-modal relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden animate-fade-in">
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2
              id="monthly-estimate-title"
              className="text-base font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Monthly estimate breakdown
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Normalized recurring run rate across {breakdown.activeRecurringCount} active{' '}
              {breakdown.activeRecurringCount === 1 ? 'item' : 'items'}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ol-btn-ghost -mr-1.5 p-1.5"
            aria-label="Close monthly estimate dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Summary figures */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Estimated monthly
              </div>
              <div
                className="font-mono-num mt-1 text-xl font-bold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatMoney(breakdown.totalMonthly, displayCurrency)}
              </div>
            </div>
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Annualized run rate
              </div>
              <div
                className="font-mono-num mt-1 text-xl font-bold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatMoney(breakdown.annualRunRate, displayCurrency)}
              </div>
            </div>
          </div>

          {/* Split by type */}
          <div
            className="divide-y rounded-xl border text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span style={{ color: 'var(--ink-secondary)' }}>Subscriptions</span>
              <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {formatMoney(breakdown.subMonthly, displayCurrency)} / mo
              </span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5">
              <span style={{ color: 'var(--ink-secondary)' }}>Recurring Life Admin</span>
              <span className="font-mono-num font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {formatMoney(breakdown.adminMonthly, displayCurrency)} / mo
              </span>
            </div>
          </div>

          {/* Category rows */}
          <div>
            <h3
              className="mb-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              By category
            </h3>
            {breakdown.categories.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                No active recurring items to estimate yet.
              </p>
            ) : (
              <div className="space-y-2">
                {breakdown.categories.map((row) => {
                  const pct =
                    breakdown.totalMonthly > 0
                      ? (row.amount / breakdown.totalMonthly) * 100
                      : 0
                  return (
                    <div key={row.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span style={{ color: 'var(--ink-primary)' }}>
                          {row.category}
                        </span>
                        <span
                          className="font-mono-num font-medium"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          {formatMoney(row.amount, displayCurrency)} ({pct.toFixed(0)}%)
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--bg-surface-muted)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(2, pct)}%`,
                            backgroundColor: 'var(--accent)',
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Paused exclusion note */}
          <div
            className="flex items-start gap-2.5 rounded-xl border p-3.5 text-xs"
            style={{
              backgroundColor: 'var(--status-paused-bg)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--status-paused-fg)',
            }}
          >
            <PauseCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-semibold">Paused items are excluded</div>
              <p className="mt-0.5 leading-relaxed opacity-90">
                {breakdown.pausedCount === 0
                  ? 'You have no paused recurring items. Pausing any item removes it from this forecast immediately.'
                  : `${breakdown.pausedCount} paused ${
                      breakdown.pausedCount === 1 ? 'item is' : 'items are'
                    } currently excluded (${formatMoney(
                      breakdown.pausedMonthly,
                      displayCurrency
                    )} / mo if resumed).`}
              </p>
            </div>
          </div>

          {breakdown.hasMultipleCurrencies && (
            <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Multi-currency amounts are converted into {displayCurrency} using built-in reference rates.
            </p>
          )}
        </div>

        <div
          className="flex justify-end border-t px-5 py-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button type="button" onClick={onClose} className="ol-btn-secondary">
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
