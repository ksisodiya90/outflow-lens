import { ACCENT_COLORS, BILLING_CYCLES, CURRENCIES, THEME_FINISHES } from '../theme/tokens'
import { DEFAULT_SETTINGS } from '../storage/storage'
import type {
  AccentColorId,
  AppSettings,
  BillingCycle,
  CurrencyCode,
  ItemType,
  OutflowExportPayload,
  OutflowItem,
  OutflowState,
  PaymentRecord,
  StoredStatus,
  ThemeFinishId,
} from '../types/outflow'
import { createId, getTodayISO } from './calculations'

const VALID_CYCLES = new Set<string>(BILLING_CYCLES.map((c) => c.value))
const VALID_CURRENCIES = new Set<string>(CURRENCIES.map((c) => c.code))
const VALID_STATUSES = new Set<string>(['active', 'paused', 'expired'])
const VALID_FINISHES = new Set<string>(THEME_FINISHES.map((f) => f.id))
const VALID_ACCENTS = new Set<string>(ACCENT_COLORS.map((a) => a.id))
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function buildExportPayload(state: OutflowState): OutflowExportPayload {
  return {
    schema: 'outflow-lens',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: state.settings,
    items: state.items,
    payments: state.payments,
  }
}

export interface ImportValidationResult {
  ok: boolean
  errors: string[]
  warnings: string[]
  items: OutflowItem[]
  payments: PaymentRecord[]
  settings?: Partial<AppSettings>
}

function normalizeCycle(raw: unknown): BillingCycle | null {
  if (typeof raw !== 'string') return null
  const lower = raw.trim().toLowerCase().replace(/[\s-]+/g, '_')
  if (VALID_CYCLES.has(lower)) return lower as BillingCycle
  if (lower === 'yearly') return 'annual'
  if (lower === 'semi_annual' || lower === 'biannual') return 'semiannual'
  if (lower === 'bi_weekly' || lower === 'fortnightly') return 'biweekly'
  if (lower === 'once' || lower === 'single') return 'one_time'
  return null
}

function normalizeType(raw: unknown): ItemType {
  if (typeof raw !== 'string') return 'subscription'
  const lower = raw.trim().toLowerCase().replace(/[\s-]+/g, '_')
  if (lower === 'life_admin' || lower === 'lifeadmin' || lower === 'admin') {
    return 'life_admin'
  }
  return 'subscription'
}

function normalizeStatus(raw: unknown, legacyActive?: unknown): StoredStatus | null {
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase()
    if (lower === 'overdue') return 'active' // overdue is computed from nextDueDate
    if (VALID_STATUSES.has(lower)) return lower as StoredStatus
    return null
  }
  if (typeof legacyActive === 'boolean') {
    return legacyActive ? 'active' : 'paused'
  }
  return 'active'
}

function isValidISODate(val: unknown): val is string {
  if (typeof val !== 'string' || !ISO_DATE_RE.test(val)) return false
  const [y, m, d] = val.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

/**
 * Validates and parses JSON import with strict field-level error reporting
 * and backward-compatible parsing for older shapes.
 */
export function parseAndValidateImport(rawText: string): ImportValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch (err) {
    return {
      ok: false,
      errors: [
        `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse file.'}`,
      ],
      warnings: [],
      items: [],
      payments: [],
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      errors: [
        'Root JSON value must be an object containing an "items" array (Outflow Lens export schema v1).',
      ],
      warnings: [],
      items: [],
      payments: [],
    }
  }

  const root = parsed as Record<string, unknown>

  if (root.schema !== undefined && root.schema !== 'outflow-lens') {
    warnings.push(
      `Unexpected schema "${String(root.schema)}". Attempting backward-compatible parse.`
    )
  }

  const rawItems = Array.isArray(root.items)
    ? root.items
    : Array.isArray(root.subscriptions)
      ? root.subscriptions
      : null

  if (!rawItems) {
    return {
      ok: false,
      errors: ['Missing required "items" array in JSON file.'],
      warnings,
      items: [],
      payments: [],
    }
  }

  const nowISO = new Date().toISOString()
  const items: OutflowItem[] = []

  rawItems.forEach((entry, idx) => {
    const label = `Item #${idx + 1}`
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      errors.push(`${label}: must be a JSON object.`)
      return
    }

    const obj = entry as Record<string, unknown>
    const name = typeof obj.name === 'string' ? obj.name.trim() : ''
    if (!name) {
      errors.push(`${label}: missing non-empty "name".`)
      return
    }

    const rawAmount = obj.amount ?? obj.cost ?? obj.price
    const amount = typeof rawAmount === 'number' ? rawAmount : Number(rawAmount)
    if (!Number.isFinite(amount) || amount < 0) {
      errors.push(`${label} ("${name}"): "amount" must be a non-negative number.`)
      return
    }

    const rawCurrency =
      typeof obj.currency === 'string' ? obj.currency.trim().toUpperCase() : 'USD'
    if (!VALID_CURRENCIES.has(rawCurrency)) {
      errors.push(
        `${label} ("${name}"): unsupported currency "${rawCurrency}". Supported: ${[
          ...VALID_CURRENCIES,
        ].join(', ')}.`
      )
      return
    }

    const cycle = normalizeCycle(obj.cycle ?? obj.billingCycle ?? 'monthly')
    if (!cycle) {
      errors.push(
        `${label} ("${name}"): invalid cycle "${String(
          obj.cycle ?? obj.billingCycle
        )}".`
      )
      return
    }

    const nextDueDate = obj.nextDueDate ?? obj.dueDate ?? obj.next_due_date
    if (!isValidISODate(nextDueDate)) {
      errors.push(
        `${label} ("${name}"): "nextDueDate" must be a valid YYYY-MM-DD date.`
      )
      return
    }

    const status = normalizeStatus(obj.status, obj.active)
    if (!status) {
      errors.push(
        `${label} ("${name}"): invalid status "${String(
          obj.status
        )}". Use active, paused, or expired.`
      )
      return
    }

    items.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : createId('itm'),
      type: normalizeType(obj.type ?? obj.kind),
      name,
      provider:
        typeof obj.provider === 'string'
          ? obj.provider.trim()
          : typeof obj.vendor === 'string'
            ? obj.vendor.trim()
            : '',
      category:
        typeof obj.category === 'string' && obj.category.trim()
          ? obj.category.trim()
          : 'Other',
      amount,
      currency: rawCurrency as CurrencyCode,
      cycle,
      nextDueDate,
      status,
      notes: typeof obj.notes === 'string' ? obj.notes : '',
      reminderDays:
        typeof obj.reminderDays === 'number' && obj.reminderDays >= 0
          ? Math.round(obj.reminderDays)
          : 7,
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : nowISO,
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : nowISO,
    })
  })

  const payments: PaymentRecord[] = []
  if (root.payments !== undefined) {
    if (!Array.isArray(root.payments)) {
      errors.push('"payments" field must be an array when provided.')
    } else {
      root.payments.forEach((entry, idx) => {
        const label = `Payment #${idx + 1}`
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
          errors.push(`${label}: must be a JSON object.`)
          return
        }
        const obj = entry as Record<string, unknown>
        const amount = Number(obj.amount)
        if (!Number.isFinite(amount) || amount < 0) {
          errors.push(`${label}: "amount" must be a non-negative number.`)
          return
        }
        const paidAt = obj.paidAt ?? obj.date
        if (!isValidISODate(paidAt)) {
          errors.push(`${label}: "paidAt" must be a valid YYYY-MM-DD date.`)
          return
        }
        const rawCur =
          typeof obj.currency === 'string' ? obj.currency.trim().toUpperCase() : 'USD'
        const currency = VALID_CURRENCIES.has(rawCur)
          ? (rawCur as CurrencyCode)
          : 'USD'

        payments.push({
          id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : createId('pay'),
          itemId: typeof obj.itemId === 'string' ? obj.itemId : '',
          itemName:
            typeof obj.itemName === 'string' && obj.itemName.trim()
              ? obj.itemName.trim()
              : 'Recorded payment',
          itemType: normalizeType(obj.itemType),
          category:
            typeof obj.category === 'string' && obj.category.trim()
              ? obj.category.trim()
              : 'Other',
          provider: typeof obj.provider === 'string' ? obj.provider.trim() : '',
          amount,
          currency,
          paidAt,
          dueDateBefore: isValidISODate(obj.dueDateBefore) ? obj.dueDateBefore : paidAt,
          note: typeof obj.note === 'string' ? obj.note : '',
          createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : nowISO,
        })
      })
    }
  }

  let settings: Partial<AppSettings> | undefined
  if (root.settings && typeof root.settings === 'object' && !Array.isArray(root.settings)) {
    const s = root.settings as Record<string, unknown>
    settings = {}
    if (typeof s.themeFinish === 'string' && VALID_FINISHES.has(s.themeFinish)) {
      settings.themeFinish = s.themeFinish as ThemeFinishId
    }
    if (typeof s.accentColor === 'string' && VALID_ACCENTS.has(s.accentColor)) {
      settings.accentColor = s.accentColor as AccentColorId
    }
    if (typeof s.darkMode === 'boolean') {
      settings.darkMode = s.darkMode
    }
    if (typeof s.currency === 'string' && VALID_CURRENCIES.has(s.currency.toUpperCase())) {
      settings.currency = s.currency.toUpperCase() as CurrencyCode
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    items,
    payments,
    settings,
  }
}

export function mergeImportedState(
  current: OutflowState,
  imported: ImportValidationResult,
  mode: 'merge' | 'replace'
): OutflowState {
  if (mode === 'replace') {
    return {
      version: 1,
      items: imported.items,
      payments: imported.payments,
      settings: {
        ...DEFAULT_SETTINGS,
        ...current.settings,
        ...(imported.settings ?? {}),
      },
      lastSavedAt: new Date().toISOString(),
    }
  }

  // Merge: upsert items and payments by id
  const itemMap = new Map(current.items.map((it) => [it.id, it]))
  for (const it of imported.items) {
    itemMap.set(it.id, it)
  }

  const paymentMap = new Map(current.payments.map((p) => [p.id, p]))
  for (const p of imported.payments) {
    paymentMap.set(p.id, p)
  }

  return {
    version: 1,
    items: Array.from(itemMap.values()),
    payments: Array.from(paymentMap.values()),
    settings: {
      ...current.settings,
      ...(imported.settings ?? {}),
    },
    lastSavedAt: new Date().toISOString(),
  }
}

function escapeCSV(value: string | number): string {
  const str = String(value ?? '')
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function buildItemsCSV(items: OutflowItem[]): string {
  const headers = [
    'id',
    'type',
    'name',
    'provider',
    'category',
    'amount',
    'currency',
    'cycle',
    'nextDueDate',
    'status',
    'reminderDays',
    'notes',
  ]
  const rows = items.map((item) =>
    [
      item.id,
      item.type,
      item.name,
      item.provider,
      item.category,
      item.amount,
      item.currency,
      item.cycle,
      item.nextDueDate,
      item.status,
      item.reminderDays,
      item.notes,
    ]
      .map(escapeCSV)
      .join(',')
  )
  return [headers.join(','), ...rows].join('\r\n')
}

export function buildPaymentsCSV(payments: PaymentRecord[]): string {
  const headers = [
    'id',
    'itemId',
    'itemName',
    'itemType',
    'provider',
    'category',
    'amount',
    'currency',
    'paidAt',
    'dueDateBefore',
    'note',
  ]
  const rows = payments.map((p) =>
    [
      p.id,
      p.itemId,
      p.itemName,
      p.itemType,
      p.provider,
      p.category,
      p.amount,
      p.currency,
      p.paidAt,
      p.dueDateBefore,
      p.note,
    ]
      .map(escapeCSV)
      .join(',')
  )
  return [headers.join(','), ...rows].join('\r\n')
}

function escapeICS(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

function cycleToRRule(cycle: BillingCycle): string | null {
  switch (cycle) {
    case 'weekly':
      return 'FREQ=WEEKLY;INTERVAL=1'
    case 'biweekly':
      return 'FREQ=WEEKLY;INTERVAL=2'
    case 'monthly':
      return 'FREQ=MONTHLY;INTERVAL=1'
    case 'quarterly':
      return 'FREQ=MONTHLY;INTERVAL=3'
    case 'semiannual':
      return 'FREQ=MONTHLY;INTERVAL=6'
    case 'annual':
      return 'FREQ=YEARLY;INTERVAL=1'
    case 'one_time':
      return null
  }
}

export function buildICS(items: OutflowItem[]): string {
  const dtStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Outflow Lens//Personal Tracker//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Outflow Lens',
  ]

  const activeItems = items.filter((item) => item.status === 'active')

  for (const item of activeItems) {
    const dtStart = item.nextDueDate.replace(/-/g, '')
    const summaryPrefix = item.type === 'subscription' ? 'Payment' : 'Life Admin'
    const summary = `${summaryPrefix}: ${item.name} (${item.currency} ${item.amount.toFixed(2)})`
    const descParts = [
      item.provider ? `Provider: ${item.provider}` : '',
      `Category: ${item.category}`,
      `Cycle: ${item.cycle}`,
      item.notes ? `Notes: ${item.notes}` : '',
    ].filter(Boolean)

    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${item.id}@outflow-lens`)
    lines.push(`DTSTAMP:${dtStamp}`)
    lines.push(`DTSTART;VALUE=DATE:${dtStart}`)
    const rrule = cycleToRRule(item.cycle)
    if (rrule) lines.push(`RRULE:${rrule}`)
    lines.push(`SUMMARY:${escapeICS(summary)}`)
    lines.push(`DESCRIPTION:${escapeICS(descParts.join('\n'))}`)
    lines.push('BEGIN:VALARM')
    lines.push('ACTION:DISPLAY')
    lines.push(`TRIGGER:-P${Math.max(1, item.reminderDays || 1)}D`)
    lines.push(`DESCRIPTION:${escapeICS(`${item.name} is due soon`)}`)
    lines.push('END:VALARM')
    lines.push('END:VEVENT')
  }

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function getBackupFilename(ext: 'json' | 'csv' | 'ics', suffix = ''): string {
  const date = getTodayISO()
  return `outflow-lens${suffix ? `-${suffix}` : ''}-${date}.${ext}`
}
