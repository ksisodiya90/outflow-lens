import { useMemo, useState } from 'react'
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react'
import { CATEGORY_CHART_PALETTE } from '../theme/tokens'
import type { CurrencyCode, PaymentRecord } from '../types/outflow'
import {
  addMonthsClampedISO,
  convertCurrency,
  formatDateShort,
  formatMoney,
  getTodayISO,
} from '../utils/calculations'
import { CategoryDonut, type CategorySlice } from '../components/charts/CategoryDonut'

type AnalyticsRange = 'month' | '3m' | '6m' | 'year' | 'all'
const PAGE_SIZE = 10

interface AnalyticsScreenProps {
  payments: PaymentRecord[]
  displayCurrency: CurrencyCode
  onDeletePayment: (payment: PaymentRecord) => void
}

export function AnalyticsScreen({
  payments,
  displayCurrency,
  onDeletePayment,
}: AnalyticsScreenProps) {
  const [range, setRange] = useState<AnalyticsRange>('6m')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [page, setPage] = useState(1)

  const todayISO = getTodayISO()

  const rangeStartISO = useMemo(() => {
    if (range === 'all') return '0000-01-01'
    if (range === 'month') return `${todayISO.slice(0, 7)}-01`
    if (range === '3m') return addMonthsClampedISO(todayISO, -3)
    if (range === '6m') return addMonthsClampedISO(todayISO, -6)
    return `${todayISO.slice(0, 4)}-01-01`
  }, [range, todayISO])

  const paymentsInRange = useMemo(
    () =>
      payments
        .filter((p) => p.paidAt >= rangeStartISO)
        .sort((a, b) => b.paidAt.localeCompare(a.paidAt)),
    [payments, rangeStartISO]
  )

  const totalSpent = useMemo(
    () =>
      paymentsInRange.reduce(
        (sum, p) => sum + convertCurrency(p.amount, p.currency, displayCurrency),
        0
      ),
    [paymentsInRange, displayCurrency]
  )

  const categorySlices = useMemo<CategorySlice[]>(() => {
    const map = new Map<string, { amount: number; count: number }>()
    for (const p of paymentsInRange) {
      const amt = convertCurrency(p.amount, p.currency, displayCurrency)
      const prev = map.get(p.category) ?? { amount: 0, count: 0 }
      map.set(p.category, { amount: prev.amount + amt, count: prev.count + 1 })
    }
    return Array.from(map.entries())
      .map(([category, v]) => ({ category, amount: v.amount, count: v.count }))
      .sort((a, b) => b.amount - a.amount)
  }, [paymentsInRange, displayCurrency])

  const monthlyTrend = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of paymentsInRange) {
      const ym = p.paidAt.slice(0, 7)
      const amt = convertCurrency(p.amount, p.currency, displayCurrency)
      map.set(ym, (map.get(ym) ?? 0) + amt)
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([ym, amount]) => {
        const [y, m] = ym.split('-').map(Number)
        const label = new Intl.DateTimeFormat(undefined, {
          month: 'short',
          year: '2-digit',
        }).format(new Date(y, m - 1, 1))
        return { ym, label, amount }
      })
  }, [paymentsInRange, displayCurrency])

  const maxMonthlyVal = useMemo(
    () => Math.max(1, ...monthlyTrend.map((m) => m.amount)),
    [monthlyTrend]
  )

  const categories = useMemo(
    () =>
      Array.from(new Set(paymentsInRange.map((p) => p.category))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [paymentsInRange]
  )

  const filteredTableRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return paymentsInRange.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false
      if (
        q &&
        !p.itemName.toLowerCase().includes(q) &&
        !p.provider.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.note.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [paymentsInRange, categoryFilter, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredTableRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginatedRows = filteredTableRows.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const avgPerMonth =
    monthlyTrend.length > 0 ? totalSpent / monthlyTrend.length : 0

  return (
    <div className="space-y-5">
      {/* Header + Date Range Selector */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            Analytics
          </h1>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            Recorded outflow totals, category distribution, and payment history.
          </p>
        </div>

        <div
          className="inline-flex flex-wrap gap-1 rounded-lg p-1"
          style={{ backgroundColor: 'var(--bg-surface-muted)' }}
          role="group"
          aria-label="Analytics date range"
        >
          {(
            [
              { id: 'month', label: 'This month' },
              { id: '3m', label: '3M' },
              { id: '6m', label: '6M' },
              { id: 'year', label: 'YTD' },
              { id: 'all', label: 'All' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setRange(opt.id)
                setPage(1)
              }}
              className="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  range === opt.id ? 'var(--bg-surface)' : 'transparent',
                color:
                  range === opt.id
                    ? 'var(--ink-primary)'
                    : 'var(--ink-secondary)',
                boxShadow: range === opt.id ? 'var(--shadow-card)' : 'none',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="surface-card p-4">
          <div className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            Total recorded spend
          </div>
          <div
            className="font-mono-num mt-1.5 text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {formatMoney(totalSpent, displayCurrency)}
          </div>
        </div>
        <div className="surface-card p-4">
          <div className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            Payments logged
          </div>
          <div
            className="font-mono-num mt-1.5 text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {paymentsInRange.length}
          </div>
        </div>
        <div className="surface-card p-4">
          <div className="text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
            Avg per active month
          </div>
          <div
            className="font-mono-num mt-1.5 text-2xl font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {formatMoney(avgPerMonth, displayCurrency)}
          </div>
        </div>
      </section>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Monthly Trend Bar Chart */}
        <section className="surface-card p-5 lg:col-span-6">
          <h2
            className="text-base font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Monthly outflow trend
          </h2>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Recorded payments grouped by calendar month
          </p>

          {monthlyTrend.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <BarChart3
                className="h-6 w-6 opacity-50"
                style={{ color: 'var(--ink-muted)' }}
              />
              <p
                className="mt-2.5 text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                No payment data in this range
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Record payments from any item to build your spend history.
              </p>
            </div>
          ) : (
            <div className="mt-6 flex h-48 items-end gap-2 sm:gap-3">
              {monthlyTrend.map((m) => {
                const heightPct = Math.max(6, (m.amount / maxMonthlyVal) * 100)
                return (
                  <div
                    key={m.ym}
                    className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
                  >
                    <span
                      className="font-mono-num truncate text-[10px] font-medium"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {formatMoney(m.amount, displayCurrency, {
                        compact: true,
                        decimals: 0,
                      })}
                    </span>
                    <div className="flex h-36 w-full items-end">
                      <div
                        className="w-full rounded-t-md transition-all duration-200"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: 'var(--accent)',
                        }}
                        title={`${m.label}: ${formatMoney(m.amount, displayCurrency)}`}
                      />
                    </div>
                    <span
                      className="truncate text-[11px]"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {m.label}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Category Mix */}
        <section className="surface-card p-5 lg:col-span-6">
          <h2
            className="text-base font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Spend by category
          </h2>
          <p className="mb-4 text-xs" style={{ color: 'var(--ink-muted)' }}>
            Distribution across recorded payments in selected range
          </p>

          {categorySlices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Receipt
                className="h-6 w-6 opacity-50"
                style={{ color: 'var(--ink-muted)' }}
              />
              <p
                className="mt-2.5 text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                No categories to display
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Category totals appear as soon as payments are logged.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <CategoryDonut
                slices={categorySlices}
                currency={displayCurrency}
                centerLabel="Total paid"
              />
              <div
                className="space-y-1.5 border-t pt-3"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                {categorySlices.slice(0, 5).map((slice, idx) => {
                  const pct = totalSpent > 0 ? (slice.amount / totalSpent) * 100 : 0
                  return (
                    <div
                      key={slice.category}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span
                        className="w-28 truncate font-medium"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {slice.category}
                      </span>
                      <div
                        className="h-2 flex-1 overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--bg-surface-muted)' }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(3, pct)}%`,
                            backgroundColor:
                              CATEGORY_CHART_PALETTE[
                                idx % CATEGORY_CHART_PALETTE.length
                              ],
                          }}
                        />
                      </div>
                      <span
                        className="font-mono-num w-14 text-right text-[11px]"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {slice.count}×
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Payment History Table */}
      <section className="surface-card overflow-hidden">
        <div
          className="flex flex-col justify-between gap-3 border-b px-5 py-4 sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Payment history
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {filteredTableRows.length}{' '}
              {filteredTableRows.length === 1 ? 'record' : 'records'}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'var(--ink-muted)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Search history..."
                className="ol-input pl-8 text-xs sm:w-48"
                aria-label="Search payment history"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="ol-input text-xs sm:w-44"
              aria-label="Filter payment history by category"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {paginatedRows.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p
              className="text-sm font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              No payments recorded yet
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
              When you record a payment on any subscription or life admin item, it appears here.
            </p>
          </div>
        ) : (
          <>
            <div
              className="hidden grid-cols-12 gap-3 border-b px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider md:grid"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--ink-muted)',
              }}
            >
              <div className="col-span-2">Paid date</div>
              <div className="col-span-4">Item &amp; note</div>
              <div className="col-span-3">Category</div>
              <div className="col-span-2 text-right">Amount</div>
              <div className="col-span-1 text-right">Action</div>
            </div>

            <ul
              className="divide-y"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {paginatedRows.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col gap-2 px-4 py-3 sm:px-5 md:grid md:grid-cols-12 md:items-center md:gap-3"
                >
                  <div
                    className="font-mono-num text-xs font-medium md:col-span-2"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {formatDateShort(p.paidAt)}
                  </div>
                  <div className="min-w-0 md:col-span-4">
                    <div
                      className="truncate text-sm font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {p.itemName}
                    </div>
                    {(p.provider || p.note) && (
                      <div
                        className="truncate text-xs"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {[p.provider, p.note].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                  <div
                    className="text-xs md:col-span-3"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {p.category}
                  </div>
                  <div
                    className="font-mono-num text-sm font-semibold md:col-span-2 md:text-right"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {formatMoney(p.amount, p.currency)}
                  </div>
                  <div className="flex justify-end md:col-span-1">
                    <button
                      type="button"
                      onClick={() => onDeletePayment(p)}
                      className="ol-btn-ghost p-1.5"
                      style={{ color: 'var(--status-overdue-fg)' }}
                      aria-label={`Delete payment record for ${p.itemName}`}
                      title="Delete payment record"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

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
                    className="ol-btn-secondary px-2 py-1"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="ol-btn-secondary px-2 py-1"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
