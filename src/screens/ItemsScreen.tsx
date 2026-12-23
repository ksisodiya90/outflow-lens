import { useMemo, useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileCheck2,
  Pause,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react'
import type {
  CurrencyCode,
  EffectiveStatus,
  ItemType,
  OutflowItem,
} from '../types/outflow'
import {
  convertCurrency,
  formatDateShort,
  formatMoney,
  formatRelativeDue,
  getActiveMonthlyContribution,
  getCycleLabel,
  getEffectiveStatus,
  getTodayISO,
} from '../utils/calculations'
import { StatusBadge } from '../components/ui/StatusBadge'

const PAGE_SIZE = 10

interface ItemsScreenProps {
  itemType: ItemType
  items: OutflowItem[]
  displayCurrency: CurrencyCode
  onSelectItem: (item: OutflowItem) => void
  onRecordPayment: (item: OutflowItem) => void
  onTogglePause: (item: OutflowItem) => void
}

export function ItemsScreen({
  itemType,
  items,
  displayCurrency,
  onSelectItem,
  onRecordPayment,
  onTogglePause,
}: ItemsScreenProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | EffectiveStatus>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [currencyFilter, setCurrencyFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)

  const todayISO = getTodayISO()

  const scopedItems = useMemo(
    () => items.filter((it) => it.type === itemType),
    [items, itemType]
  )

  const categories = useMemo(
    () =>
      Array.from(new Set(scopedItems.map((it) => it.category))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [scopedItems]
  )

  const currencies = useMemo(
    () =>
      Array.from(new Set(scopedItems.map((it) => it.currency))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [scopedItems]
  )

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return scopedItems
      .filter((item) => {
        const eff = getEffectiveStatus(item, todayISO)
        if (statusFilter !== 'all' && eff !== statusFilter) return false
        if (categoryFilter !== 'all' && item.category !== categoryFilter)
          return false
        if (currencyFilter !== 'all' && item.currency !== currencyFilter)
          return false
        if (
          q &&
          !item.name.toLowerCase().includes(q) &&
          !item.provider.toLowerCase().includes(q) &&
          !item.category.toLowerCase().includes(q)
        ) {
          return false
        }
        return true
      })
      .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
  }, [
    scopedItems,
    statusFilter,
    categoryFilter,
    currencyFilter,
    searchQuery,
    todayISO,
  ])

  const filteredMonthlyTotal = useMemo(
    () =>
      filteredItems.reduce(
        (sum, it) =>
          sum +
          convertCurrency(
            getActiveMonthlyContribution(it),
            it.currency,
            displayCurrency
          ),
        0
      ),
    [filteredItems, displayCurrency]
  )

  const hasActiveFilters =
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    currencyFilter !== 'all' ||
    searchQuery.trim() !== ''

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginated = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  const isSubs = itemType === 'subscription'
  const EmptyIcon = isSubs ? CreditCard : FileCheck2

  const resetFilters = () => {
    setStatusFilter('all')
    setCategoryFilter('all')
    setCurrencyFilter('all')
    setSearchQuery('')
    setPage(1)
  }

  return (
    <div className="space-y-5">
      {/* Header — no redundant Add button (single Add new lives in Top bar) */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            {isSubs ? 'Subscriptions' : 'Life Admin'}
          </h1>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            {isSubs
              ? 'Recurring digital services, tools, media, and memberships.'
              : 'Policies, renewals, licenses, leases, and annual obligations.'}
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Active monthly est.
          </div>
          <div
            className="font-mono-num text-lg font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {formatMoney(filteredMonthlyTotal, displayCurrency)}
          </div>
        </div>
      </div>

      {/* Consolidated filter card */}
      <section className="surface-card p-3.5" aria-label="Filters">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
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
              placeholder={`Filter ${isSubs ? 'subscriptions' : 'life admin'}...`}
              className="ol-input pl-8 text-xs"
              aria-label={`Filter ${isSubs ? 'subscriptions' : 'life admin'}`}
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | EffectiveStatus)
                setPage(1)
              }}
              className="ol-input text-xs"
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="overdue">Overdue</option>
              <option value="paused">Paused</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="ol-input text-xs"
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 lg:col-span-2">
            <select
              value={currencyFilter}
              onChange={(e) => {
                setCurrencyFilter(e.target.value)
                setPage(1)
              }}
              className="ol-input text-xs"
              aria-label="Filter by currency"
            >
              <option value="all">All currencies</option>
              {currencies.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ol-btn-secondary shrink-0 px-2.5"
                title="Reset filters"
                aria-label="Reset filters"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Ledger List */}
      <section className="surface-card overflow-hidden" aria-label="Items list">
        {paginated.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--ink-muted)',
              }}
            >
              <EmptyIcon className="h-5.5 w-5.5" />
            </div>
            <h2
              className="mt-3.5 text-sm font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              {scopedItems.length === 0
                ? isSubs
                  ? 'No subscriptions yet'
                  : 'No life admin items yet'
                : 'No items match these filters'}
            </h2>
            <p
              className="mt-1 max-w-sm text-xs leading-relaxed"
              style={{ color: 'var(--ink-muted)' }}
            >
              {scopedItems.length === 0
                ? isSubs
                  ? 'Track your recurring software, media, hosting, and memberships by choosing Add new in the top bar.'
                  : 'Track insurance renewals, passports, leases, vehicle inspections, and tax deadlines using Add new in the top bar.'
                : 'Try adjusting your status, category, currency, or search filter.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ol-btn-secondary mt-4 text-xs"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Column Header */}
            <div
              className="hidden grid-cols-12 gap-3 border-b px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider md:grid"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
                backgroundColor: 'var(--bg-surface-muted)',
              }}
            >
              <div className="col-span-4">Item &amp; provider</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Next due</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-2 text-right">Amount</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            <ul
              className="divide-y"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {paginated.map((item) => {
                const eff = getEffectiveStatus(item, todayISO)
                return (
                  <li
                    key={item.id}
                    className="transition-colors hover:bg-[var(--bg-surface-hover)]"
                  >
                    <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-5 md:grid md:grid-cols-12 md:items-center md:gap-3">
                      {/* Name & Provider */}
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="min-w-0 text-left md:col-span-4"
                      >
                        <div
                          className="truncate text-sm font-semibold"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {item.name}
                        </div>
                        <div
                          className="mt-0.5 truncate text-xs"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {item.provider || 'No provider'}
                        </div>
                      </button>

                      {/* Category */}
                      <div
                        className="text-xs md:col-span-2"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        <span className="md:hidden" style={{ color: 'var(--ink-muted)' }}>
                          Category:{' '}
                        </span>
                        {item.category}
                      </div>

                      {/* Next due */}
                      <div className="md:col-span-2">
                        <div
                          className="font-mono-num text-xs font-medium"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {formatDateShort(item.nextDueDate)}
                        </div>
                        <div
                          className="text-[11px]"
                          style={{
                            color:
                              eff === 'overdue'
                                ? 'var(--status-overdue-fg)'
                                : 'var(--ink-muted)',
                          }}
                        >
                          {eff === 'paused'
                            ? 'Paused'
                            : eff === 'expired'
                              ? 'Expired'
                              : formatRelativeDue(item.nextDueDate, todayISO)}
                        </div>
                      </div>

                      {/* Status — single treatment per row */}
                      <div className="md:col-span-1">
                        <StatusBadge status={eff} />
                      </div>

                      {/* Amount & Cycle */}
                      <div className="flex items-baseline justify-between md:col-span-2 md:block md:text-right">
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
                          {getCycleLabel(item.cycle)}
                        </div>
                      </div>

                      {/* Row quick actions */}
                      <div className="flex items-center justify-end gap-1 md:col-span-1">
                        {item.status !== 'expired' && (
                          <button
                            type="button"
                            onClick={() => onRecordPayment(item)}
                            className="ol-btn-ghost p-1.5"
                            title="Record payment"
                            aria-label={`Record payment for ${item.name}`}
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        {item.status !== 'expired' && (
                          <button
                            type="button"
                            onClick={() => onTogglePause(item)}
                            className="ol-btn-ghost p-1.5"
                            title={item.status === 'paused' ? 'Resume item' : 'Pause item'}
                            aria-label={
                              item.status === 'paused'
                                ? `Resume ${item.name}`
                                : `Pause ${item.name}`
                            }
                          >
                            {item.status === 'paused' ? (
                              <Play className="h-3.5 w-3.5" />
                            ) : (
                              <Pause className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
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
                  Page {safePage} of {totalPages} ({filteredItems.length} total)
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
