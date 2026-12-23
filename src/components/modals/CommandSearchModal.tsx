import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart3,
  Calendar,
  CreditCard,
  FileCheck2,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react'
import type { NavSection, OutflowItem } from '../../types/outflow'
import {
  formatDateCompact,
  formatMoney,
  getEffectiveStatus,
} from '../../utils/calculations'
import { StatusBadge } from '../ui/StatusBadge'

interface CommandSearchModalProps {
  open: boolean
  items: OutflowItem[]
  onClose: () => void
  onSelectItem: (item: OutflowItem) => void
  onNavigate: (section: NavSection) => void
  onOpenAdd: (type?: 'subscription' | 'life_admin') => void
}

const QUICK_NAV: { section: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { section: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard },
  { section: 'subscriptions', label: 'Go to Subscriptions', icon: CreditCard },
  { section: 'life_admin', label: 'Go to Life Admin', icon: FileCheck2 },
  { section: 'calendar', label: 'Go to Calendar', icon: Calendar },
  { section: 'analytics', label: 'Go to Analytics', icon: BarChart3 },
  { section: 'settings', label: 'Go to Settings', icon: Settings },
]

export function CommandSearchModal({
  open,
  items,
  onClose,
  onSelectItem,
  onNavigate,
  onOpenAdd,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    const timer = setTimeout(() => inputRef.current?.focus(), 20)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 8)
    return items
      .filter(
        (it) =>
          it.name.toLowerCase().includes(q) ||
          it.provider.toLowerCase().includes(q) ||
          it.category.toLowerCase().includes(q) ||
          it.notes.toLowerCase().includes(q)
      )
      .slice(0, 12)
  }, [items, query])

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return QUICK_NAV
    return QUICK_NAV.filter((n) => n.label.toLowerCase().includes(q))
  }, [query])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[10vh] sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Workspace search"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="surface-modal relative z-10 w-full max-w-xl overflow-hidden animate-fade-in">
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <Search className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items, providers, categories, or screens..."
            className="w-full bg-transparent text-sm"
            style={{ color: 'var(--ink-primary)' }}
            aria-label="Search workspace"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="ol-btn-ghost p-1"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd
            className="hidden rounded border px-1.5 py-0.5 text-[11px] font-medium sm:inline-block"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-muted)',
              backgroundColor: 'var(--bg-surface-muted)',
            }}
          >
            Esc
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {/* Quick actions */}
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            Quick actions
          </div>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenAdd('subscription')
              }}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-[var(--bg-surface-hover)]"
              style={{ color: 'var(--ink-primary)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Add subscription</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose()
                onOpenAdd('life_admin')
              }}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-[var(--bg-surface-hover)]"
              style={{ color: 'var(--ink-primary)' }}
            >
              <Plus className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Add life admin item</span>
            </button>
          </div>

          {/* Matching items */}
          <div
            className="mt-2 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--ink-muted)' }}
          >
            Tracked items ({filteredItems.length})
          </div>
          {filteredItems.length === 0 ? (
            <div className="px-2.5 py-4 text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
              {items.length === 0
                ? 'No tracked items yet. Add a subscription or life admin item to search here.'
                : 'No items match your search.'}
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onClose()
                    onSelectItem(item)
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-surface-hover)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="truncate text-sm font-medium"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {item.name}
                      </span>
                      <StatusBadge status={getEffectiveStatus(item)} />
                    </div>
                    <div
                      className="truncate text-xs"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {item.provider || item.category} · Due {formatDateCompact(item.nextDueDate)}
                    </div>
                  </div>
                  <div
                    className="font-mono-num shrink-0 text-sm font-semibold"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {formatMoney(item.amount, item.currency)}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Navigation */}
          {filteredNav.length > 0 && (
            <>
              <div
                className="mt-2 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ink-muted)' }}
              >
                Screens
              </div>
              <div className="space-y-0.5">
                {filteredNav.map(({ section, label, icon: Icon }) => (
                  <button
                    key={section}
                    type="button"
                    onClick={() => {
                      onClose()
                      onNavigate(section)
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-[var(--bg-surface-hover)]"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
