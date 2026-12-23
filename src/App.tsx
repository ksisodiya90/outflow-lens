import { useCallback, useEffect, useMemo, useState } from 'react'
import { storage } from './storage/storage'
import { applyThemeTokens } from './theme/tokens'
import type {
  AppSettings,
  ConfirmDialogState,
  ItemType,
  NavSection,
  OutflowItem,
  OutflowState,
  PaymentRecord,
  ToastMessage,
} from './types/outflow'
import {
  addDaysISO,
  createId,
  formatDateShort,
  getActiveReminders,
  getEffectiveStatus,
  getTodayISO,
  rollForwardDueDate,
} from './utils/calculations'
import {
  buildExportPayload,
  buildICS,
  buildItemsCSV,
  buildPaymentsCSV,
  getBackupFilename,
  mergeImportedState,
  triggerFileDownload,
  type ImportValidationResult,
} from './utils/dataExchange'
import { AppShell } from './components/shell/AppShell'
import { RemindersDrawer } from './components/shell/RemindersDrawer'
import { AddNewChooserModal } from './components/modals/AddNewChooserModal'
import { CommandSearchModal } from './components/modals/CommandSearchModal'
import { ItemFormModal, type ItemFormValues } from './components/modals/ItemFormModal'
import { ItemDetailDrawer } from './components/modals/ItemDetailDrawer'
import { MonthlyEstimateDialog } from './components/modals/MonthlyEstimateDialog'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { ToastRegion } from './components/ui/ToastRegion'
import { DashboardScreen } from './screens/DashboardScreen'
import { ItemsScreen } from './screens/ItemsScreen'
import { CalendarScreen } from './screens/CalendarScreen'
import { AnalyticsScreen } from './screens/AnalyticsScreen'
import { SettingsScreen } from './screens/SettingsScreen'

export default function App() {
  const [state, setState] = useState<OutflowState>(() => storage.load())
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard')

  // Overlays & modals
  const [searchOpen, setSearchOpen] = useState(false)
  const [remindersOpen, setRemindersOpen] = useState(false)
  const [chooserOpen, setChooserOpen] = useState(false)
  const [monthlyEstimateOpen, setMonthlyEstimateOpen] = useState(false)

  const [formState, setFormState] = useState<{
    open: boolean
    mode: 'create' | 'edit'
    initialType: ItemType
    editingItem: OutflowItem | null
  }>({
    open: false,
    mode: 'create',
    initialType: 'subscription',
    editingItem: null,
  })

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(
    null
  )
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  // Apply theme tokens whenever settings change
  useEffect(() => {
    applyThemeTokens(
      state.settings.themeFinish,
      state.settings.accentColor,
      state.settings.darkMode
    )
  }, [
    state.settings.themeFinish,
    state.settings.accentColor,
    state.settings.darkMode,
  ])

  // Global Ctrl+K / Cmd+K workspace search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const pushToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'neutral') => {
      const id = createId('toast')
      setToasts((prev) => [...prev, { id, message, tone }])
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3800)
    },
    []
  )

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const commitState = useCallback(
    (updater: (prev: OutflowState) => OutflowState) => {
      setState((prev) => storage.save(updater(prev)))
    },
    []
  )

  const todayISO = getTodayISO()

  const reminders = useMemo(
    () =>
      getActiveReminders(
        state.items,
        state.settings.dismissedReminderKeys,
        todayISO
      ),
    [state.items, state.settings.dismissedReminderKeys, todayISO]
  )

  const unreadReminders = useMemo(
    () => reminders.filter((r) => !r.isRead).length,
    [reminders]
  )

  const counts = useMemo(() => {
    const next7 = addDaysISO(todayISO, 7)
    let subscriptions = 0
    let lifeAdmin = 0
    let overdue = 0
    let upcoming7d = 0

    for (const item of state.items) {
      if (item.type === 'subscription') subscriptions++
      else lifeAdmin++
      const eff = getEffectiveStatus(item, todayISO)
      if (eff === 'overdue') overdue++
      if (
        item.status === 'active' &&
        item.nextDueDate >= todayISO &&
        item.nextDueDate <= next7
      ) {
        upcoming7d++
      }
    }

    return { subscriptions, lifeAdmin, overdue, upcoming7d }
  }, [state.items, todayISO])

  const selectedItem = useMemo(
    () => state.items.find((it) => it.id === selectedItemId) ?? null,
    [state.items, selectedItemId]
  )

  const openCreateForm = (type: ItemType) => {
    setChooserOpen(false)
    setFormState({
      open: true,
      mode: 'create',
      initialType: type,
      editingItem: null,
    })
  }

  const openEditForm = (item: OutflowItem) => {
    setFormState({
      open: true,
      mode: 'edit',
      initialType: item.type,
      editingItem: item,
    })
  }

  const handleSaveItem = (values: ItemFormValues) => {
    const nowISO = new Date().toISOString()
    if (formState.mode === 'edit' && formState.editingItem) {
      const targetId = formState.editingItem.id
      commitState((prev) => ({
        ...prev,
        items: prev.items.map((it) =>
          it.id === targetId
            ? {
                ...it,
                ...values,
                updatedAt: nowISO,
              }
            : it
        ),
      }))
      pushToast(`Updated "${values.name}"`, 'success')
    } else {
      const newItem: OutflowItem = {
        id: createId('itm'),
        ...values,
        createdAt: nowISO,
        updatedAt: nowISO,
      }
      commitState((prev) => ({
        ...prev,
        items: [newItem, ...prev.items],
      }))
      pushToast(
        values.type === 'subscription'
          ? `Subscription "${values.name}" added`
          : `Life admin item "${values.name}" added`,
        'success'
      )
    }
    setFormState((prev) => ({ ...prev, open: false, editingItem: null }))
  }

  const handleTogglePause = (item: OutflowItem) => {
    const nextStatus = item.status === 'paused' ? 'active' : 'paused'
    const nowISO = new Date().toISOString()
    commitState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === item.id
          ? { ...it, status: nextStatus, updatedAt: nowISO }
          : it
      ),
    }))
    pushToast(
      nextStatus === 'paused'
        ? `"${item.name}" paused — excluded from monthly forecast`
        : `"${item.name}" resumed`,
      'neutral'
    )
  }

  const handleRecordPayment = (
    item: OutflowItem,
    details?: { amount: number; paidAt: string; note: string }
  ) => {
    const nowISO = new Date().toISOString()
    const paidAt = details?.paidAt || getTodayISO()
    const amount = details?.amount ?? item.amount
    const note = details?.note ?? ''

    const nextDue = rollForwardDueDate(item.nextDueDate, item.cycle)
    const nextStatus = item.cycle === 'one_time' ? 'expired' : item.status

    const payment: PaymentRecord = {
      id: createId('pay'),
      itemId: item.id,
      itemName: item.name,
      itemType: item.type,
      category: item.category,
      provider: item.provider,
      amount,
      currency: item.currency,
      paidAt,
      dueDateBefore: item.nextDueDate,
      note,
      createdAt: nowISO,
    }

    commitState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === item.id
          ? {
              ...it,
              nextDueDate: nextDue,
              status: nextStatus,
              updatedAt: nowISO,
            }
          : it
      ),
      payments: [payment, ...prev.payments],
    }))

    pushToast(
      item.cycle === 'one_time'
        ? `Payment recorded for "${item.name}" — marked expired`
        : `Payment recorded — next due ${formatDateShort(nextDue)}`,
      'success'
    )
  }

  const handleRequestDeleteItem = (item: OutflowItem) => {
    setConfirmDialog({
      title: `Delete "${item.name}"?`,
      description:
        'This removes the item from your active ledger. Past payment records in Analytics will remain intact.',
      confirmLabel: 'Delete item',
      tone: 'danger',
      onConfirm: () => {
        commitState((prev) => ({
          ...prev,
          items: prev.items.filter((it) => it.id !== item.id),
        }))
        if (selectedItemId === item.id) setSelectedItemId(null)
        pushToast(`Deleted "${item.name}"`, 'neutral')
      },
    })
  }

  const handleRequestDeletePayment = (payment: PaymentRecord) => {
    setConfirmDialog({
      title: 'Delete payment record?',
      description: `Remove the recorded payment for "${payment.itemName}" on ${formatDateShort(
        payment.paidAt
      )}? This does not change the item's next due date.`,
      confirmLabel: 'Delete record',
      tone: 'danger',
      onConfirm: () => {
        commitState((prev) => ({
          ...prev,
          payments: prev.payments.filter((p) => p.id !== payment.id),
        }))
        pushToast('Payment record deleted', 'neutral')
      },
    })
  }

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    commitState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }))
  }

  const handleMarkReminderRead = (key: string) => {
    commitState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        dismissedReminderKeys: Array.from(
          new Set([...prev.settings.dismissedReminderKeys, key])
        ),
      },
    }))
  }

  const handleMarkAllRemindersRead = () => {
    const allKeys = reminders.map((r) => r.key)
    commitState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        dismissedReminderKeys: Array.from(
          new Set([...prev.settings.dismissedReminderKeys, ...allKeys])
        ),
      },
    }))
    pushToast('All reminders marked read', 'neutral')
  }

  const handleExportJSON = () => {
    const payload = buildExportPayload(state)
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      getBackupFilename('json', 'backup'),
      'application/json'
    )
    pushToast('Exported JSON backup', 'success')
  }

  const handleExportItemsCSV = () => {
    triggerFileDownload(
      buildItemsCSV(state.items),
      getBackupFilename('csv', 'items'),
      'text/csv;charset=utf-8'
    )
    pushToast('Exported items CSV', 'success')
  }

  const handleExportPaymentsCSV = () => {
    triggerFileDownload(
      buildPaymentsCSV(state.payments),
      getBackupFilename('csv', 'payments'),
      'text/csv;charset=utf-8'
    )
    pushToast('Exported payments CSV', 'success')
  }

  const handleExportICS = () => {
    triggerFileDownload(
      buildICS(state.items),
      getBackupFilename('ics', 'calendar'),
      'text/calendar;charset=utf-8'
    )
    pushToast('Exported calendar (.ics)', 'success')
  }

  const handleApplyImport = (
    result: ImportValidationResult,
    mode: 'merge' | 'replace'
  ) => {
    const runImport = () => {
      commitState((prev) => mergeImportedState(prev, result, mode))
      pushToast(
        `Imported ${result.items.length} ${
          result.items.length === 1 ? 'item' : 'items'
        } and ${result.payments.length} ${
          result.payments.length === 1 ? 'payment' : 'payments'
        } (${mode})`,
        'success'
      )
    }

    if (mode === 'replace' && (state.items.length > 0 || state.payments.length > 0)) {
      setConfirmDialog({
        title: 'Replace existing data?',
        description: `This will replace your current ${state.items.length} items and ${state.payments.length} payments with ${result.items.length} imported items and ${result.payments.length} payments.`,
        confirmLabel: 'Replace data',
        tone: 'danger',
        onConfirm: runImport,
      })
    } else {
      runImport()
    }
  }

  const handleClearAllData = () => {
    setConfirmDialog({
      title: 'Clear all local data?',
      description:
        'This permanently removes all items and payment history from this browser. Export a JSON backup first if you want to keep a copy.',
      confirmLabel: 'Clear everything',
      tone: 'danger',
      onConfirm: () => {
        const fresh = storage.clear()
        setState(fresh)
        setSelectedItemId(null)
        pushToast('Workspace cleared', 'neutral')
      },
    })
  }

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onNavigate={setActiveSection}
        counts={counts}
        unreadReminders={unreadReminders}
        lastSavedAt={state.lastSavedAt}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenReminders={() => setRemindersOpen(true)}
        onOpenAdd={() => {
          if (activeSection === 'subscriptions') {
            openCreateForm('subscription')
          } else if (activeSection === 'life_admin') {
            openCreateForm('life_admin')
          } else {
            setChooserOpen(true)
          }
        }}
      >
        {activeSection === 'dashboard' && (
          <DashboardScreen
            items={state.items}
            payments={state.payments}
            reminders={reminders}
            displayCurrency={state.settings.currency}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            onOpenMonthlyEstimate={() => setMonthlyEstimateOpen(true)}
          />
        )}

        {activeSection === 'subscriptions' && (
          <ItemsScreen
            itemType="subscription"
            items={state.items}
            displayCurrency={state.settings.currency}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            onRecordPayment={(item) => handleRecordPayment(item)}
            onTogglePause={handleTogglePause}
          />
        )}

        {activeSection === 'life_admin' && (
          <ItemsScreen
            itemType="life_admin"
            items={state.items}
            displayCurrency={state.settings.currency}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            onRecordPayment={(item) => handleRecordPayment(item)}
            onTogglePause={handleTogglePause}
          />
        )}

        {activeSection === 'calendar' && (
          <CalendarScreen
            items={state.items}
            displayCurrency={state.settings.currency}
            onSelectItem={(item) => setSelectedItemId(item.id)}
            onRecordPayment={(item) => handleRecordPayment(item)}
          />
        )}

        {activeSection === 'analytics' && (
          <AnalyticsScreen
            payments={state.payments}
            displayCurrency={state.settings.currency}
            onDeletePayment={handleRequestDeletePayment}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsScreen
            state={state}
            onUpdateSettings={handleUpdateSettings}
            onExportJSON={handleExportJSON}
            onExportItemsCSV={handleExportItemsCSV}
            onExportPaymentsCSV={handleExportPaymentsCSV}
            onExportICS={handleExportICS}
            onApplyImport={handleApplyImport}
            onClearAllData={handleClearAllData}
          />
        )}
      </AppShell>

      <AddNewChooserModal
        open={chooserOpen}
        onClose={() => setChooserOpen(false)}
        onSelect={openCreateForm}
      />

      <CommandSearchModal
        open={searchOpen}
        items={state.items}
        onClose={() => setSearchOpen(false)}
        onSelectItem={(item) => setSelectedItemId(item.id)}
        onNavigate={setActiveSection}
        onOpenAdd={(t) => (t ? openCreateForm(t) : setChooserOpen(true))}
      />

      <RemindersDrawer
        open={remindersOpen}
        reminders={reminders}
        onClose={() => setRemindersOpen(false)}
        onSelectItem={(item) => setSelectedItemId(item.id)}
        onRecordPayment={(item) => handleRecordPayment(item)}
        onMarkRead={handleMarkReminderRead}
        onMarkAllRead={handleMarkAllRemindersRead}
      />

      <ItemFormModal
        open={formState.open}
        mode={formState.mode}
        initialType={formState.initialType}
        defaultCurrency={state.settings.currency}
        editingItem={formState.editingItem}
        onClose={() =>
          setFormState((prev) => ({ ...prev, open: false, editingItem: null }))
        }
        onSubmit={handleSaveItem}
      />

      <ItemDetailDrawer
        item={selectedItem}
        payments={state.payments}
        onClose={() => setSelectedItemId(null)}
        onEdit={openEditForm}
        onTogglePause={handleTogglePause}
        onDelete={handleRequestDeleteItem}
        onRecordPayment={handleRecordPayment}
      />

      <MonthlyEstimateDialog
        open={monthlyEstimateOpen}
        items={state.items}
        displayCurrency={state.settings.currency}
        onClose={() => setMonthlyEstimateOpen(false)}
      />

      <ConfirmDialog
        dialog={confirmDialog}
        onClose={() => setConfirmDialog(null)}
      />

      <ToastRegion toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}
