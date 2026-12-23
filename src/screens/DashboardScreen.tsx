import { useMemo, useState } from 'react'
import {
  Calculator,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Inbox,
  PieChart,
  Receipt,
} from 'lucide-react'
import type { CurrencyCode, OutflowItem, PaymentRecord } from '../types/outflow'
import {
  addDaysISO,
  convertCurrency,
  diffDays,
  formatDateCompact,
  formatMoney,
  formatRelativeDue,
  generateOccurrencesInRange,
  getActiveMonthlyContribution,
  getCycleShort,
  getEffectiveStatus,
  getPaidThisMonthTotal,
  getTodayISO,
  type ReminderEntry,
} from '../utils/calculations'
import { CategoryDonut, type CategorySlice } from '../components/charts/CategoryDonut'
import { StatusBadge } from '../components/ui/StatusBadge'

type DateWindow = '7d' | '30d' | '90d' | 'month'
type UpNextTab = 'all' | 'payments' | 'life_admin' | 'reminders' | 'overdue'

const PAGE_SIZE = 6

interface DashboardScreenProps {
  items: OutflowItem[]
  payments: PaymentRecord[]
  reminders: ReminderEntry[]
  displayCurrency: CurrencyCode
  onSelectItem: (item: OutflowItem) => void
  onOpenMonthlyEstimate: () => void
}

export function DashboardScreen({
  items,
  payments,
  reminders,
  displayCurrency,
  onSelectItem,
  onOpenMonthlyEstimate,
}: DashboardScreenProps) {
  const [windowRange, setWindowRange] = useState<DateWindow>('30d')
  const [activeTab, setActiveTab] = useState<UpNextTab>('all')
  const [page, setPage] = useState(1)

  const todayISO = getTodayISO()

  const rangeBounds = useMemo(() => {
    if (windowRange === '7d') {
      return { start: todayISO, end: addDaysISO(todayISO, 7), label: 'Next 7 days' }
    }
    if (windowRange === '30d') {
      return { start: todayISO, end: addDaysISO(todayISO, 30), label: 'Next 30 days' }
    }
    if (windowRange === '90d') {
      return { start: todayISO, end: addDaysISO(todayISO, 90), label: 'Next 90 days' }
    }
    const now = new Date()
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const endISO = `${endOfMonth.getFullYear()}-${String(
      endOfMonth.getMonth() + 1
    ).padStart(2, '0')}-${String(endOfMonth.getDate()).padStart(2, '0')}`
    return { start: todayISO, end: endISO, label: 'Rest of month' }
  }, [windowRange, todayISO])

  const upcomingOccurrences = useMemo(
    () =>
      generateOccurrencesInRange(
        items,
        rangeBounds.start,
        rangeBounds.end,
        todayISO,
        { includeOverdue: true, includePaused: false }
      ),
    [items, rangeBounds, todayISO]
  )

  const upcomingOutflowTotal = useMemo(
    () =>
      upcomingOccurrences.reduce(
        (sum, occ) =>
          sum + convertCurrency(occ.item.amount, occ.item.currency, displayCurrency),
        0
      ),
    [upcomingOccurrences, displayCurrency]
  )

  const paidThisMonth = useMemo(
    () => getPaidThisMonthTotal(payments, displayCurrency, todayISO),
    [payments, displayCurrency, todayISO]
  )

  const activeSubscriptionsCount = useMemo(
    () =>
      items.filter(
        (it) => it.type === 'subscription' && it.status === 'active'
      ).length,
    [items]
  )

  const expiringIn30DaysCount = useMemo(
    () =>
      items.filter((it) => {
        if (it.status !== 'active') return false
        const delta = diffDays(todayISO, it.nextDueDate)
        return delta >= 0 && delta <= 30
      }).length,
    [items, todayISO]
  )

  const categorySlices = useMemo<CategorySlice[]>(() => {
    const map = new Map<string, { amount: number; count: number }>()
    for (const item of items) {
      if (item.status !== 'active' || item.cycle === 'one_time') continue
      const monthly = convertCurrency(
        getActiveMonthlyContribution(item),
        item.currency,
        displayCurrency
      )
      const prev = map.get(item.category) ?? { amount: 0, count: 0 }
      map.set(item.category, { amount: prev.amount + monthly, count: prev.count + 1 })
    }
    return Array.from(map.entries())
      .map(([category, v]) => ({ category, amount: v.amount, count: v.count }))
      .sort((a, b) => b.amount - a.amount)
  }, [items, displayCurrency])

  const upNextRows = useMemo(() => {
    const activeItems = items.filter((it) => it.status === 'active')
    const reminderIds = new Set(reminders.map((r) => r.item.id))

    const filtered = activeItems.filter((it) => {
      const eff = getEffectiveStatus(it, todayISO)
      switch (activeTab) {
        case 'all':
          return true
        case 'payments':
          return it.type === 'subscription'
        case 'life_admin':
          return it.type === 'life_admin'
        case 'reminders':
          return reminderIds.has(it.id)
        case 'overdue':
          return eff === 'overdue'
      }
    })

    return filtered.sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
  }, [items, reminders, activeTab, todayISO])

  const totalPages = Math.max(1, Math.ceil(upNextRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedRows = upNextRows.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const overdueCount = useMemo(
    () => items.filter((it) => getEffectiveStatus(it, todayISO) === 'overdue').length,
    [items, todayISO]
  )

  const tabs: { id: UpNextTab; label: string; count?: number }[] = [
    { id: 'all', label: 'All' },
    { id: 'payments', label: 'Payments' },
    { id: 'life_admin', label: 'Life Admin' },
    { id: 'reminders', label: 'Reminders', count: reminders.length || undefined },
    { id: 'overdue', label: 'Overdue', count: overdueCount || undefined },
  ]

  return (
    <div className="space-y-5">
      {/* Page Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            Scheduled commitments, recurring outflow, and upcoming deadlines.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMonthlyEstimate}
          className="ol-btn-secondary"
        >
          <Calculator className="h-4 w-4" />
          <span>Monthly estimate</span>
        </button>
      </div>

      {/* Upcoming Outflow Hero Card */}
      <section className="surface-card p-5" aria-labelledby="upcoming-outflow-heading">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2
              id="upcoming-outflow-heading"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--ink-muted)' }}
            >
              Upcoming outflow · {rangeBounds.label}
            </h2>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span
                className="font-mono-num text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatMoney(upcomingOutflowTotal, displayCurrency)}
              </span>
              <span className="text-sm" style={{ color: 'var(--ink-secondary)' }}>
                {upcomingOccurrences.length}{' '}
                {upcomingOccurrences.length === 1
                  ? 'scheduled payment'
                  : 'scheduled payments'}
              </span>
            </div>
          </div>

          <div
            className="inline-flex flex-wrap gap-1 self-start rounded-lg p-1 sm:self-center"
            style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            role="group"
            aria-label="Upcoming outflow date range"
          >
            {(
              [
                { id: '7d', label: '7 days' },
                { id: '30d', label: '30 days' },
                { id: '90d', label: '90 days' },
                { id: 'month', label: 'This month' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWindowRange(opt.id)}
                className="rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    windowRange === opt.id ? 'var(--bg-surface)' : 'transparent',
                  color:
                    windowRange === opt.id
                      ? 'var(--ink-primary)'
                      : 'var(--ink-secondary)',
                  boxShadow:
                    windowRange === opt.id ? 'var(--shadow-card)' : 'none',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Three Metric Tiles */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        aria-label="Key metrics"
      >
        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Paid this month
            </span>
            <Receipt className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />
          </div>
          <div
            className="font-mono-num mt-2 text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {formatMoney(paidThisMonth.total, displayCurrency)}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
            {paidThisMonth.count}{' '}
            {paidThisMonth.count === 1 ? 'recorded payment' : 'recorded payments'}
          </div>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Active subscriptions
            </span>
            <CreditCard className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />
          </div>
          <div
            className="font-mono-num mt-2 text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {activeSubscriptionsCount}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
            Included in monthly forecast
          </div>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Expiring in 30 days
            </span>
            <CalendarClock className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />
          </div>
          <div
            className="font-mono-num mt-2 text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {expiringIn30DaysCount}
          </div>
          <div className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
            Due between today and {formatDateCompact(addDaysISO(todayISO, 30))}
          </div>
        </div>
      </section>

      {/* Up Next List + Monthly Breakdown Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Up Next */}
        <section
          className="surface-card flex flex-col lg:col-span-7"
          aria-labelledby="up-next-heading"
        >
          <div
            className="flex flex-col gap-3 border-b px-5 py-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="up-next-heading"
                className="text-base font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Up next
              </h2>
              <span
                className="font-mono-num text-xs"
                style={{ color: 'var(--ink-muted)' }}
              >
                {upNextRows.length} {upNextRows.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div
              className="flex flex-wrap gap-1"
              role="tablist"
              aria-label="Up next filter tabs"
            >
              {tabs.map((tab) => {
                const selected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveTab(tab.id)
                      setPage(1)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--accent-soft)'
                        : 'var(--bg-surface-muted)',
                      color: selected
                        ? 'var(--accent-soft-text)'
                        : 'var(--ink-secondary)',
                    }}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span className="font-mono-num opacity-85">{tab.count}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex-1">
            {paginatedRows.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--bg-surface-muted)',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <Inbox className="h-5 w-5" />
                </div>
                <p
                  className="mt-3 text-sm font-semibold"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {items.length === 0
                    ? 'No commitments tracked yet'
                    : activeTab === 'all'
                      ? 'No active upcoming items right now'
                      : `No ${activeTab.replace('_', ' ')} items right now`}
                </p>
                <p
                  className="mt-1 max-w-xs text-xs leading-relaxed"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {items.length === 0
                    ? 'Use Add new in the top bar to add your first subscription or life admin renewal.'
                    : 'Everything in this view is clear.'}
                </p>
              </div>
            ) : (
              <ul
                className="divide-y"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {paginatedRows.map((item) => {
                  const eff = getEffectiveStatus(item, todayISO)
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="truncate text-sm font-semibold"
                              style={{ color: 'var(--ink-primary)' }}
                            >
                              {item.name}
                            </span>
                            <StatusBadge status={eff} />
                          </div>
                          <div
                            className="mt-0.5 truncate text-xs"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            {item.provider ? `${item.provider} · ` : ''}
                            {formatDateCompact(item.nextDueDate)} (
                            {formatRelativeDue(item.nextDueDate, todayISO)})
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div
                            className="font-mono-num text-sm font-semibold"
                            style={{ color: 'var(--ink-primary)' }}
                          >
                            {formatMoney(item.amount, item.currency)}
                          </div>
                          <div
                            className="text-[11px]"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            {getCycleShort(item.cycle)}
                          </div>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {totalPages > 1 && (
            <div
              className="flex items-center justify-between border-t px-5 py-3 text-xs"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-secondary)',
              }}
            >
              <span className="font-mono-num">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="ol-btn-secondary px-2 py-1 text-xs disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="ol-btn-secondary px-2 py-1 text-xs disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Monthly Breakdown Donut */}
        <section
          className="surface-card flex flex-col p-5 lg:col-span-5"
          aria-labelledby="monthly-breakdown-heading"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2
                id="monthly-breakdown-heading"
                className="text-base font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Monthly breakdown
              </h2>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Active recurring spend by category
              </p>
            </div>
          </div>

          {categorySlices.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--bg-surface-muted)',
                  color: 'var(--ink-muted)',
                }}
              >
                <PieChart className="h-5 w-5" />
              </div>
              <p
                className="mt-3 text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                No recurring breakdown yet
              </p>
              <p
                className="mt-1 max-w-xs text-xs leading-relaxed"
                style={{ color: 'var(--ink-muted)' }}
              >
                Add an active recurring subscription or renewal to see your category mix.
              </p>
            </div>
          ) : (
            <div className="flex flex-1 items-center">
              <CategoryDonut slices={categorySlices} currency={displayCurrency} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
