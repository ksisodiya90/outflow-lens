import { useRef, useState, type ChangeEvent } from 'react'
import {
  AlertCircle,
  Calendar,
  Check,
  Download,
  FileJson,
  FileSpreadsheet,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import { ACCENT_COLORS, CURRENCIES, THEME_FINISHES } from '../theme/tokens'
import type {
  AccentColorId,
  AppSettings,
  CurrencyCode,
  OutflowState,
  ThemeFinishId,
} from '../types/outflow'
import {
  parseAndValidateImport,
  type ImportValidationResult,
} from '../utils/dataExchange'

interface SettingsScreenProps {
  state: OutflowState
  onUpdateSettings: (patch: Partial<AppSettings>) => void
  onExportJSON: () => void
  onExportItemsCSV: () => void
  onExportPaymentsCSV: () => void
  onExportICS: () => void
  onApplyImport: (
    result: ImportValidationResult,
    mode: 'merge' | 'replace'
  ) => void
  onClearAllData: () => void
}

export function SettingsScreen({
  state,
  onUpdateSettings,
  onExportJSON,
  onExportItemsCSV,
  onExportPaymentsCSV,
  onExportICS,
  onApplyImport,
  onClearAllData,
}: SettingsScreenProps) {
  const { settings } = state
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge')
  const [pasteText, setPasteText] = useState('')
  const [validation, setValidation] = useState<ImportValidationResult | null>(
    null
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleParseText = (raw: string) => {
    const result = parseAndValidateImport(raw)
    setValidation(result)
    if (result.ok) {
      onApplyImport(result, importMode)
      setPasteText('')
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : ''
      handleParseText(text)
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: 'var(--ink-primary)' }}
        >
          Settings
        </h1>
        <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
          Customize your visual finish, accent colour, display currency, and portable backups.
        </p>
      </div>

      {/* Appearance: Dark Mode + 7 Theme Finishes + 12 Accent Colours */}
      <section className="surface-card space-y-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Appearance
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              Choose one of seven calibrated theme finishes, twelve accent colours, and light or dark mode.
            </p>
          </div>

          <div
            className="inline-flex rounded-lg p-1"
            style={{ backgroundColor: 'var(--bg-surface-muted)' }}
            role="group"
            aria-label="Color mode"
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: false })}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: !settings.darkMode
                  ? 'var(--bg-surface)'
                  : 'transparent',
                color: !settings.darkMode
                  ? 'var(--ink-primary)'
                  : 'var(--ink-secondary)',
                boxShadow: !settings.darkMode ? 'var(--shadow-card)' : 'none',
              }}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: true })}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: settings.darkMode
                  ? 'var(--bg-surface)'
                  : 'transparent',
                color: settings.darkMode
                  ? 'var(--ink-primary)'
                  : 'var(--ink-secondary)',
                boxShadow: settings.darkMode ? 'var(--shadow-card)' : 'none',
              }}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        {/* 7 Theme Finishes */}
        <div>
          <div
            className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--ink-muted)' }}
          >
            Theme finish (7)
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {THEME_FINISHES.map((finish) => {
              const active = settings.themeFinish === finish.id
              const swatch = settings.darkMode
                ? finish.swatchDark
                : finish.swatchLight
              return (
                <button
                  key={finish.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ themeFinish: finish.id as ThemeFinishId })
                  }
                  aria-pressed={active}
                  className="flex flex-col rounded-xl border p-3 text-left transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface)',
                    borderColor: active
                      ? 'var(--accent)'
                      : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {finish.name}
                    </span>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      {swatch.map((hex, i) => (
                        <span
                          key={`${finish.id}-${i}`}
                          className="h-3.5 w-3.5 rounded-full border"
                          style={{
                            backgroundColor: hex,
                            borderColor: 'var(--border-strong)',
                          }}
                        />
                      ))}
                    </span>
                  </div>
                  <span
                    className="mt-1 text-[11px] leading-snug"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {finish.description}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 12 Accent Colours */}
        <div>
          <div
            className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--ink-muted)' }}
          >
            Accent colour (12)
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {ACCENT_COLORS.map((acc) => {
              const active = settings.accentColor === acc.id
              const hex = settings.darkMode ? acc.dark.base : acc.light.base
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ accentColor: acc.id as AccentColorId })
                  }
                  aria-pressed={active}
                  className="flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-soft)'
                      : 'var(--bg-surface)',
                    borderColor: active
                      ? 'var(--accent)'
                      : 'var(--border-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  <span
                    className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: hex, color: '#FFFFFF' }}
                  >
                    {active && <Check className="h-3 w-3" />}
                  </span>
                  <span className="truncate">{acc.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Currency Preference */}
      <section className="surface-card p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2
              className="text-base font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              Default display currency
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
              Used for dashboard summaries, analytics totals, and the default currency on new items.
            </p>
          </div>
          <select
            value={settings.currency}
            onChange={(e) =>
              onUpdateSettings({ currency: e.target.value as CurrencyCode })
            }
            className="ol-input sm:w-64"
            aria-label="Default display currency"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol}) — {c.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Data Export & Import */}
      <section className="surface-card space-y-5 p-5">
        <div>
          <h2
            className="text-base font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Data export &amp; import
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
            Export portable JSON backups, spreadsheets, or an ICS calendar feed, or restore from JSON.
          </p>
        </div>

        {/* Exports */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={onExportJSON}
            className="ol-btn-secondary justify-start px-3.5 py-2.5"
          >
            <FileJson className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportItemsCSV}
            className="ol-btn-secondary justify-start px-3.5 py-2.5"
          >
            <FileSpreadsheet className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">Items CSV</span>
          </button>
          <button
            type="button"
            onClick={onExportPaymentsCSV}
            className="ol-btn-secondary justify-start px-3.5 py-2.5"
          >
            <Download className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">Payments CSV</span>
          </button>
          <button
            type="button"
            onClick={onExportICS}
            className="ol-btn-secondary justify-start px-3.5 py-2.5"
          >
            <Calendar className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <span className="truncate">Calendar (.ics)</span>
          </button>
        </div>

        {/* Import */}
        <div
          className="space-y-3 border-t pt-5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                className="text-sm font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                Import JSON backup
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Validates every item and payment before updating local storage.
              </p>
            </div>

            <div
              className="inline-flex rounded-lg p-1"
              style={{ backgroundColor: 'var(--bg-surface-muted)' }}
              role="group"
              aria-label="Import strategy"
            >
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    importMode === 'merge' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    importMode === 'merge'
                      ? 'var(--ink-primary)'
                      : 'var(--ink-secondary)',
                  boxShadow:
                    importMode === 'merge' ? 'var(--shadow-card)' : 'none',
                }}
              >
                Merge
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    importMode === 'replace' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    importMode === 'replace'
                      ? 'var(--ink-primary)'
                      : 'var(--ink-secondary)',
                  boxShadow:
                    importMode === 'replace' ? 'var(--shadow-card)' : 'none',
                }}
              >
                Replace
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="ol-btn-primary"
            >
              <Upload className="h-4 w-4" />
              <span>Choose JSON file ({importMode})</span>
            </button>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              or paste JSON below
            </span>
          </div>

          <div className="space-y-2">
            <textarea
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder='{"schema":"outflow-lens","version":1,"items":[...],"payments":[...]}'
              className="ol-input font-mono-num text-xs"
              aria-label="Paste JSON backup to import"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={!pasteText.trim()}
                onClick={() => handleParseText(pasteText)}
                className="ol-btn-secondary text-xs disabled:opacity-40"
              >
                Validate &amp; import pasted JSON
              </button>
            </div>
          </div>

          {/* Validation Feedback */}
          {validation && !validation.ok && (
            <div
              className="rounded-xl border p-3.5 text-xs"
              style={{
                backgroundColor: 'var(--status-overdue-bg)',
                borderColor: 'var(--status-overdue-dot)',
                color: 'var(--status-overdue-fg)',
              }}
              role="alert"
            >
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Import validation failed ({validation.errors.length})</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {validation.errors.slice(0, 8).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
                {validation.errors.length > 8 && (
                  <li>…and {validation.errors.length - 8} more issues.</li>
                )}
              </ul>
            </div>
          )}

          {validation && validation.ok && validation.warnings.length > 0 && (
            <div
              className="rounded-xl border p-3 text-xs"
              style={{
                backgroundColor: 'var(--status-expired-bg)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--status-expired-fg)',
              }}
            >
              {validation.warnings.join(' ')}
            </div>
          )}

          <details className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
            <summary className="cursor-pointer font-medium hover:underline">
              View JSON schema v1 format
            </summary>
            <pre
              className="font-mono-num mt-2 overflow-x-auto rounded-lg border p-3 text-[11px]"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-primary)',
              }}
            >{`{
  "schema": "outflow-lens",
  "version": 1,
  "exportedAt": "2026-12-23T12:00:00.000Z",
  "settings": { "themeFinish": "porcelain", "accentColor": "cobalt", "darkMode": false, "currency": "USD" },
  "items": [
    {
      "id": "itm_...",
      "type": "subscription | life_admin",
      "name": "Example",
      "provider": "Provider",
      "category": "Software & SaaS",
      "amount": 12.00,
      "currency": "USD",
      "cycle": "weekly | biweekly | monthly | quarterly | semiannual | annual | one_time",
      "nextDueDate": "2027-01-15",
      "status": "active | paused | expired",
      "reminderDays": 7,
      "notes": ""
    }
  ],
  "payments": []
}`}</pre>
          </details>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            Reset local workspace
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
            Removes all {state.items.length} tracked items and {state.payments.length}{' '}
            payment records from this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearAllData}
          className="ol-btn-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear all data</span>
        </button>
      </section>
    </div>
  )
}
