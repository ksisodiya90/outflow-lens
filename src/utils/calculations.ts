import { BILLING_CYCLES, CURRENCIES } from '../theme/tokens'
import type {
  BillingCycle,
  CurrencyCode,
  EffectiveStatus,
  OutflowItem,
  PaymentRecord,
} from '../types/outflow'

export function getTodayISO(): string {
  const now = new Date()
  return formatLocalISO(now)
}

export function formatLocalISO(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0)
}

export function diffDays(fromISO: string, toISO: string): number {
  const a = parseISODate(fromISO)
  const b = parseISODate(toISO)
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

export function addDaysISO(iso: string, days: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return formatLocalISO(d)
}

export function addMonthsClampedISO(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const targetMonthIndex = (m - 1) + months
  const targetYear = y + Math.floor(targetMonthIndex / 12)
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12
  const lastDayOfTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate()
  const clampedDay = Math.min(d, lastDayOfTargetMonth)
  return `${targetYear}-${String(normalizedMonth + 1).padStart(2, '0')}-${String(
    clampedDay
  ).padStart(2, '0')}`
}

/**
 * Computed Rule: Effective status
 * - Paused items remain 'paused' even if their stored due date is in the past.
 * - Expired items remain 'expired'.
 * - Active items whose nextDueDate < today are 'overdue'.
 * - Otherwise 'active'.
 */
export function getEffectiveStatus(
  item: OutflowItem,
  todayISO: string = getTodayISO()
): EffectiveStatus {
  if (item.status === 'paused') return 'paused'
  if (item.status === 'expired') return 'expired'
  if (item.nextDueDate && item.nextDueDate < todayISO) return 'overdue'
  return 'active'
}

/**
 * Computed Rule: Rolling nextDueDate forward by one billing/renewal cycle.
 */
export function rollForwardDueDate(
  currentDueISO: string,
  cycle: BillingCycle
): string {
  switch (cycle) {
    case 'weekly':
      return addDaysISO(currentDueISO, 7)
    case 'biweekly':
      return addDaysISO(currentDueISO, 14)
    case 'monthly':
      return addMonthsClampedISO(currentDueISO, 1)
    case 'quarterly':
      return addMonthsClampedISO(currentDueISO, 3)
    case 'semiannual':
      return addMonthsClampedISO(currentDueISO, 6)
    case 'annual':
      return addMonthsClampedISO(currentDueISO, 12)
    case 'one_time':
      return currentDueISO
  }
}

/**
 * Computed Rule: Monthly normalized amount.
 * Paused and expired items contribute 0 to the active monthly forecast.
 * One-time items contribute 0 to recurring monthly run-rate (they appear in scheduled outflow).
 */
export function getMonthlyEquivalent(
  amount: number,
  cycle: BillingCycle
): number {
  switch (cycle) {
    case 'weekly':
      return (amount * 52) / 12
    case 'biweekly':
      return (amount * 26) / 12
    case 'monthly':
      return amount
    case 'quarterly':
      return amount / 3
    case 'semiannual':
      return amount / 6
    case 'annual':
      return amount / 12
    case 'one_time':
      return 0
  }
}

export function getActiveMonthlyContribution(item: OutflowItem): number {
  if (item.status !== 'active') return 0
  return getMonthlyEquivalent(item.amount, item.cycle)
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (from === to) return amount
  const fromMeta = CURRENCIES.find((c) => c.code === from)
  const toMeta = CURRENCIES.find((c) => c.code === to)
  if (!fromMeta || !toMeta) return amount
  const inUSD = amount * fromMeta.rateToUSD
  return inUSD / toMeta.rateToUSD
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; decimals?: number }
): string {
  const decimals =
    options?.decimals ?? (currency === 'JPY' ? 0 : 2)
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      notation: options?.compact ? 'compact' : 'standard',
    }).format(amount)
  } catch {
    const meta = CURRENCIES.find((c) => c.code === currency)
    return `${meta?.symbol ?? currency} ${amount.toFixed(decimals)}`
  }
}

export function formatDateShort(iso: string): string {
  if (!iso) return '—'
  const d = parseISODate(iso)
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

export function formatDateCompact(iso: string): string {
  if (!iso) return '—'
  const d = parseISODate(iso)
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(d)
}

export function formatRelativeDue(
  iso: string,
  todayISO: string = getTodayISO()
): string {
  const delta = diffDays(todayISO, iso)
  if (delta === 0) return 'Due today'
  if (delta === 1) return 'Due tomorrow'
  if (delta === -1) return '1 day overdue'
  if (delta < 0) return `${Math.abs(delta)} days overdue`
  if (delta <= 30) return `In ${delta} days`
  const months = Math.round(delta / 30)
  return months === 1 ? 'In ~1 month' : `In ~${months} months`
}

export function getCycleLabel(cycle: BillingCycle): string {
  return BILLING_CYCLES.find((c) => c.value === cycle)?.label ?? cycle
}

export function getCycleShort(cycle: BillingCycle): string {
  return BILLING_CYCLES.find((c) => c.value === cycle)?.short ?? ''
}

export interface ScheduledOccurrence {
  key: string
  item: OutflowItem
  dueDate: string
  effectiveStatus: EffectiveStatus
  isProjected: boolean
}

/**
 * Generates scheduled occurrences for active items between startISO and endISO (inclusive).
 * Paused and expired items are excluded from scheduled outflow projections.
 * Overdue active items are included when includeOverdue is true.
 */
export function generateOccurrencesInRange(
  items: OutflowItem[],
  startISO: string,
  endISO: string,
  todayISO: string = getTodayISO(),
  options?: { includeOverdue?: boolean; includePaused?: boolean }
): ScheduledOccurrence[] {
  const results: ScheduledOccurrence[] = []
  const includeOverdue = options?.includeOverdue ?? true
  const includePaused = options?.includePaused ?? false

  for (const item of items) {
    if (item.status === 'expired') continue
    if (item.status === 'paused' && !includePaused) continue
    if (!item.nextDueDate) continue

    const eff = getEffectiveStatus(item, todayISO)

    // If overdue and before window start, include its actual overdue date once when requested
    if (eff === 'overdue' && item.nextDueDate < startISO) {
      if (includeOverdue) {
        results.push({
          key: `${item.id}:${item.nextDueDate}`,
          item,
          dueDate: item.nextDueDate,
          effectiveStatus: 'overdue',
          isProjected: false,
        })
      }
      if (item.cycle === 'one_time') continue
    }

    let cursor = item.nextDueDate
    let guard = 0
    while (cursor <= endISO && guard < 120) {
      if (cursor >= startISO) {
        results.push({
          key: `${item.id}:${cursor}`,
          item,
          dueDate: cursor,
          effectiveStatus:
            cursor === item.nextDueDate ? eff : item.status === 'paused' ? 'paused' : 'active',
          isProjected: cursor !== item.nextDueDate,
        })
      }
      if (item.cycle === 'one_time') break
      const next = rollForwardDueDate(cursor, item.cycle)
      if (next === cursor) break
      cursor = next
      guard++
    }
  }

  return results.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
}

export interface ReminderEntry {
  key: string
  item: OutflowItem
  effectiveStatus: EffectiveStatus
  daysUntilDue: number
  isRead: boolean
}

/**
 * Builds active reminders: any overdue active item, plus any active item
 * due within its reminderDays window (default 7 days).
 */
export function getActiveReminders(
  items: OutflowItem[],
  dismissedKeys: string[],
  todayISO: string = getTodayISO()
): ReminderEntry[] {
  const dismissedSet = new Set(dismissedKeys)
  const list: ReminderEntry[] = []

  for (const item of items) {
    if (item.status !== 'active') continue
    const eff = getEffectiveStatus(item, todayISO)
    const daysUntilDue = diffDays(todayISO, item.nextDueDate)
    const windowDays = Math.max(0, item.reminderDays ?? 7)

    if (eff === 'overdue' || daysUntilDue <= windowDays) {
      const key = `${item.id}@${item.nextDueDate}`
      list.push({
        key,
        item,
        effectiveStatus: eff,
        daysUntilDue,
        isRead: dismissedSet.has(key),
      })
    }
  }

  return list.sort((a, b) => a.daysUntilDue - b.daysUntilDue)
}

export function getPaidThisMonthTotal(
  payments: PaymentRecord[],
  displayCurrency: CurrencyCode,
  todayISO: string = getTodayISO()
): { total: number; count: number } {
  const monthPrefix = todayISO.slice(0, 7) // YYYY-MM
  let total = 0
  let count = 0
  for (const p of payments) {
    if (p.paidAt.startsWith(monthPrefix)) {
      total += convertCurrency(p.amount, p.currency, displayCurrency)
      count++
    }
  }
  return { total, count }
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
