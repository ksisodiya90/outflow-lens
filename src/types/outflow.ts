export type NavSection =
  | 'dashboard'
  | 'subscriptions'
  | 'life_admin'
  | 'calendar'
  | 'analytics'
  | 'settings'

export type ItemType = 'subscription' | 'life_admin'

export type BillingCycle =
  | 'weekly'
  | 'biweekly'
  | 'monthly'
  | 'quarterly'
  | 'semiannual'
  | 'annual'
  | 'one_time'

export type StoredStatus = 'active' | 'paused' | 'expired'

export type EffectiveStatus = 'active' | 'paused' | 'overdue' | 'expired'

export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'INR'
  | 'CAD'
  | 'AUD'
  | 'JPY'
  | 'CHF'
  | 'SGD'

export type ThemeFinishId =
  | 'porcelain'
  | 'alabaster'
  | 'glacier'
  | 'sage'
  | 'graphite'
  | 'sandstone'
  | 'contrast'

export type AccentColorId =
  | 'cobalt'
  | 'emerald'
  | 'teal'
  | 'amber'
  | 'terracotta'
  | 'crimson'
  | 'indigo'
  | 'cyan'
  | 'forest'
  | 'ochre'
  | 'rosewood'
  | 'slate'

export interface OutflowItem {
  id: string
  type: ItemType
  name: string
  provider: string
  category: string
  amount: number
  currency: CurrencyCode
  cycle: BillingCycle
  nextDueDate: string // YYYY-MM-DD
  status: StoredStatus
  notes: string
  reminderDays: number
  createdAt: string // ISO timestamp
  updatedAt: string // ISO timestamp
}

export interface PaymentRecord {
  id: string
  itemId: string
  itemName: string
  itemType: ItemType
  category: string
  provider: string
  amount: number
  currency: CurrencyCode
  paidAt: string // YYYY-MM-DD
  dueDateBefore: string // YYYY-MM-DD
  note: string
  createdAt: string // ISO timestamp
}

export interface AppSettings {
  themeFinish: ThemeFinishId
  accentColor: AccentColorId
  darkMode: boolean
  currency: CurrencyCode
  dismissedReminderKeys: string[]
}

export interface OutflowState {
  version: 1
  items: OutflowItem[]
  payments: PaymentRecord[]
  settings: AppSettings
  lastSavedAt: string | null
}

export interface OutflowExportPayload {
  schema: 'outflow-lens'
  version: 1
  exportedAt: string
  settings: AppSettings
  items: OutflowItem[]
  payments: PaymentRecord[]
}

export interface ToastMessage {
  id: string
  message: string
  tone: 'neutral' | 'success' | 'warning' | 'danger'
}

export interface ConfirmDialogState {
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  onConfirm: () => void
}
