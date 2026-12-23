import { useMemo, useState } from 'react'
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  List,
} from 'lucide-react'
import type { CurrencyCode, OutflowItem } from '../types/outflow'
import {
  convertCurrency,
  formatDateShort,
  formatLocalISO,
  formatMoney,
  generateOccurrencesInRange,
  getCycleLabel,
  getTodayISO,
  type ScheduledOccurrence,
} from '../utils/calculations'
import { StatusBadge } from '../components/ui/StatusBadge'

interface CalendarScreenProps {
  items: OutflowItem[]
  displayCurrency: CurrencyCode
  onSelectItem: (item: OutflowItem) => void
  onRecordPayment: (item: OutflowItem) => void
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarScreen({
  items,
  displayCurrency,
  onSelectItem,
  onRecordPayment,
}: CalendarScreenProps) {
  const todayISO = getTodayISO()
  const now = new Date()

  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month')
  const [cursorYear, setCursorYear] = useState(now.getFullYear())
  const [cursorMonth, setCursorMonth] = useState(now.getMonth()) // 0-indexed
  const [selectedDayISO, setSelectedDayISO] = useState(todayISO)

  const monthBounds = useMemo(() => {
    const first = new Date(cursorYear, cursorMonth, 1)
    const last = new Date(cursorYear, cursorMonth + 1, 0)
    return {
      first,
      last,
      startISO: formatLocalISO(first),
      endISO: formatLocalISO(last),
      monthLabel: new Intl.DateTimeFormat(undefined, {
        month: 'long',
        year: 'numeric',
      }).format(first),
    }
  }, [cursorYear, cursorMonth])

  const occurrences = useMemo(
    () =>
      generateOccurrencesInRange(
        items,
        monthBounds.startISO,
        monthBounds.endISO,
        todayISO,
        { includeOverdue: false, includePaused: false }
      ),
    [items, monthBounds, todayISO]
  )

  const byDate = useMemo(() => {
    const map = new Map<string, ScheduledOccurrence[]>()
    for (const occ of occurrences) {
      const list = map.get(occ.dueDate) ?? []
      list.push(occ)
      map.set(occ.dueDate, list)
    }
    return map
  }, [occurrences])

  const monthTotal = useMemo(
    () =>
      occurrences.reduce(
        (sum, occ) =>
          sum + convertCurrency(occ.item.amount, occ.item.currency, displayCurrency),
        0
      ),
    [occurrences, displayCurrency]
  )

  const calendarCells = useMemo(() => {
    const firstWeekday = monthBounds.first.getDay()
    const daysInMonth = monthBounds.last.getDate()
    const cells: { iso: string | null; dayNum: number | null }[] = []

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ iso: null, dayNum: null })
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${cursorYear}-${String(cursorMonth + 1).padStart(
        2,
        '0'
      )}-${String(day).padStart(2, '0')}`
      cells.push({ iso, dayNum: day })
    }
    while (cells.length % 7 !== 0) {
      cells.push({ iso: null, dayNum: null })
    }
    return cells
  }, [cursorYear, cursorMonth, monthBounds])

  const selectedDayItems = byDate.get(selectedDayISO) ?? []

  const stepMonth = (delta: number) => {
    const d = new Date(cursorYear, cursorMonth + delta, 1)
    setCursorYear(d.getFullYear())
    setCursorMonth(d.getMonth())
    setSelectedDayISO(formatLocalISO(d))
  }

  const jumpToday = () => {
    const t = new Date()
    setCursorYear(t.getFullYear())
    setCursorMonth(t.getMonth())
    setSelectedDayISO(todayISO)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            Calendar
          </h1>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            Scheduled due dates projected from your active subscriptions and life admin items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-lg p-1"
            style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            role="group"
            aria-label="Calendar view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  viewMode === 'month' ? 'var(--bg-surface)' : 'transparent',
                color:
                  viewMode === 'month'
                    ? 'var(--ink-primary)'
                    : 'var(--ink-secondary)',
                boxShadow: viewMode === 'month' ? 'var(--shadow-card)' : 'none',
              }}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              <span>Month</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  viewMode === 'agenda' ? 'var(--bg-surface)' : 'transparent',
                color:
                  viewMode === 'agenda'
                    ? 'var(--ink-primary)'
                    : 'var(--ink-secondary)',
                boxShadow: viewMode === 'agenda' ? 'var(--shadow-card)' : 'none',
              }}
            >
              <List className="h-3.5 w-3.5" />
              <span>Agenda</span>
            </button>
          </div>
        </div>
      </div>

      {/* Month Controls Bar */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            className="ol-btn-secondary px-2 py-1.5"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2
            className="min-w-36 text-center text-sm font-semibold sm:text-base"
            style={{ color: 'var(--ink-primary)' }}
          >
            {monthBounds.monthLabel}
          </h2>
          <button
            type="button"
            onClick={() => stepMonth(1)}
            className="ol-btn-secondary px-2 py-1.5"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={jumpToday}
            className="ol-btn-ghost text-xs"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span style={{ color: 'var(--ink-secondary)' }}>
            {occurrences.length}{' '}
            {occurrences.length === 1 ? 'event' : 'events'}
          </span>
          <span
            className="font-mono-num text-sm font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {formatMoney(monthTotal, displayCurrency)}
          </span>
        </div>
      </section>

      {viewMode === 'month' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Month Grid */}
          <section
            className="surface-card overflow-hidden p-3 sm:p-4 lg:col-span-8"
            aria-label="Monthly calendar grid"
          >
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-1.5 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {day.slice(0, 2)}
                  <span className="hidden sm:inline">{day.slice(2)}</span>
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {calendarCells.map((cell, index) => {
                if (!cell.iso) {
                  return <div key={`empty-${index}`} className="min-h-14 sm:min-h-20" />
                }
                const dayEvents = byDate.get(cell.iso) ?? []
                const isToday = cell.iso === todayISO
                const isSelected = cell.iso === selectedDayISO
                const hasOverdue = dayEvents.some(
                  (e) => e.effectiveStatus === 'overdue'
                )

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDayISO(cell.iso!)}
                    aria-pressed={isSelected}
                    aria-label={`${formatDateShort(cell.iso)}, ${dayEvents.length} events`}
                    className="flex min-h-14 flex-col items-start justify-between rounded-lg border p-1.5 text-left transition-colors sm:min-h-20 sm:p-2"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--accent-soft)'
                        : 'var(--bg-surface)',
                      borderColor: isSelected
                        ? 'var(--accent)'
                        : isToday
                          ? 'var(--border-strong)'
                          : 'var(--border-subtle)',
                    }}
                  >
                    <span
                      className="font-mono-num inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold"
                      style={{
                        backgroundColor: isToday ? 'var(--accent)' : 'transparent',
                        color: isToday
                          ? 'var(--accent-on)'
                          : isSelected
                            ? 'var(--accent-soft-text)'
                            : 'var(--ink-primary)',
                      }}
                    >
                      {cell.dayNum}
                    </span>

                    {dayEvents.length > 0 && (
                      <div className="mt-1 w-full space-y-0.5">
                        {/* Compact dots on very narrow screens, crisp pills on sm+ */}
                        <div className="flex flex-wrap gap-1 sm:hidden">
                          {dayEvents.slice(0, 3).map((ev) => (
                            <span
                              key={ev.key}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  ev.effectiveStatus === 'overdue'
                                    ? 'var(--status-overdue-dot)'
                                    : 'var(--accent)',
                              }}
                            />
                          ))}
                        </div>

                        <div className="hidden space-y-0.5 sm:block">
                          {dayEvents.slice(0, 2).map((ev) => (
                            <div
                              key={ev.key}
                              className="truncate rounded px-1.5 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor:
                                  ev.effectiveStatus === 'overdue'
                                    ? 'var(--status-overdue-bg)'
                                    : 'var(--bg-surface-muted)',
                                color:
                                  ev.effectiveStatus === 'overdue'
                                    ? 'var(--status-overdue-fg)'
                                    : 'var(--ink-primary)',
                              }}
                            >
                              {ev.item.name}
                            </div>
                          ))}
                          {dayEvents.length > 2 && (
                            <div
                              className="px-1 text-[10px] font-medium"
                              style={{
                                color: hasOverdue
                                  ? 'var(--status-overdue-fg)'
                                  : 'var(--ink-muted)',
                              }}
                            >
                              +{dayEvents.length - 2} more
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Day Panel */}
          <section
            className="surface-card flex flex-col lg:col-span-4"
            aria-labelledby="day-panel-heading"
          >
            <div
              className="border-b px-4 py-3.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h3
                id="day-panel-heading"
                className="text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {formatDateShort(selectedDayISO)}
              </h3>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
                {selectedDayItems.length}{' '}
                {selectedDayItems.length === 1 ? 'scheduled item' : 'scheduled items'}
              </p>
            </div>

            <div className="flex-1 p-4">
              {selectedDayItems.length === 0 ? (
                <div className="py-10 text-center">
                  <p
                    className="text-sm font-medium"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    No items due on this day
                  </p>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Select another highlighted day or switch to Agenda view to see the whole month.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {selectedDayItems.map((occ) => (
                    <div
                      key={occ.key}
                      className="rounded-xl border p-3.5"
                      style={{
                        backgroundColor: 'var(--bg-surface-muted)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectItem(occ.item)}
                          className="min-w-0 text-left"
                        >
                          <div
                            className="truncate text-sm font-semibold hover:underline"
                            style={{ color: 'var(--ink-primary)' }}
                          >
                            {occ.item.name}
                          </div>
                          <div
                            className="mt-0.5 text-xs"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            {occ.item.provider || occ.item.category} ·{' '}
                            {getCycleLabel(occ.item.cycle)}
                          </div>
                        </button>
                        <span
                          className="font-mono-num shrink-0 text-sm font-semibold"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {formatMoney(occ.item.amount, occ.item.currency)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <StatusBadge status={occ.effectiveStatus} />
                        {!occ.isProjected && occ.item.status !== 'expired' ? (
                          <button
                            type="button"
                            onClick={() => onRecordPayment(occ.item)}
                            className="ol-btn-primary py-1 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Record payment</span>
                          </button>
                        ) : (
                          <span
                            className="text-[11px]"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            Projected cycle
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        /* Agenda View */
        <section className="surface-card overflow-hidden" aria-label="Monthly agenda">
          {occurrences.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <CalendarIcon
                className="mx-auto h-7 w-7 opacity-50"
                style={{ color: 'var(--ink-muted)' }}
              />
              <h3
                className="mt-3 text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                No scheduled events in {monthBounds.monthLabel}
              </h3>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Active subscriptions and life admin items due this month will appear here automatically.
              </p>
            </div>
          ) : (
            <ul
              className="divide-y"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {occurrences.map((occ) => (
                <li key={occ.key}>
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-surface-hover)] sm:px-5">
                    <button
                      type="button"
                      onClick={() => onSelectItem(occ.item)}
                      className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                    >
                      <div
                        className="font-mono-num flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border text-center"
                        style={{
                          backgroundColor: 'var(--bg-surface-muted)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <span
                          className="text-xs font-bold leading-none"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          {occ.dueDate.slice(8, 10)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="truncate text-sm font-semibold"
                            style={{ color: 'var(--ink-primary)' }}
                          >
                            {occ.item.name}
                          </span>
                          <StatusBadge status={occ.effectiveStatus} />
                        </div>
                        <div
                          className="mt-0.5 truncate text-xs"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {formatDateShort(occ.dueDate)} ·{' '}
                          {occ.item.provider || occ.item.category}
                          {occ.isProjected ? ' · Projected' : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-3">
                      <span
                        className="font-mono-num text-sm font-semibold"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {formatMoney(occ.item.amount, occ.item.currency)}
                      </span>
                      {!occ.isProjected && (
                        <button
                          type="button"
                          onClick={() => onRecordPayment(occ.item)}
                          className="ol-btn-secondary py-1 text-xs"
                        >
                          Pay
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
