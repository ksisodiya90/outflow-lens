import { useState, type ReactNode } from 'react'
import {
  BarChart3,
  Bell,
  Calendar,
  CloudOff,
  CreditCard,
  FileCheck2,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react'
import type { NavSection } from '../../types/outflow'

interface AppShellProps {
  activeSection: NavSection
  onNavigate: (section: NavSection) => void
  counts: {
    subscriptions: number
    lifeAdmin: number
    overdue: number
    upcoming7d: number
  }
  unreadReminders: number
  lastSavedAt: string | null
  onOpenSearch: () => void
  onOpenReminders: () => void
  onOpenAdd: () => void
  children: ReactNode
}

export function AppShell({
  activeSection,
  onNavigate,
  counts,
  unreadReminders,
  lastSavedAt,
  onOpenSearch,
  onOpenReminders,
  onOpenAdd,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [syncPopoverOpen, setSyncPopoverOpen] = useState(false)

  const todayLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())

  const navItems: {
    id: NavSection
    label: string
    icon: typeof LayoutDashboard
    badge?: number
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: counts.overdue > 0 ? counts.overdue : undefined,
    },
    {
      id: 'subscriptions',
      label: 'Subscriptions',
      icon: CreditCard,
      badge: counts.subscriptions,
    },
    {
      id: 'life_admin',
      label: 'Life Admin',
      icon: FileCheck2,
      badge: counts.lifeAdmin,
    },
    {
      id: 'calendar',
      label: 'Calendar',
      icon: Calendar,
      badge: counts.upcoming7d > 0 ? counts.upcoming7d : undefined,
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
    },
  ]

  const renderSidebarNav = (closeOnPick: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-4">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard')
            if (closeOnPick) setMobileMenuOpen(false)
          }}
          className="flex items-center gap-2.5 rounded-lg text-left"
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-on)' }}
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="2.1" />
              <circle cx="12" cy="12" r="2.75" fill="currentColor" />
            </svg>
          </span>
          <div className="min-w-0">
            <div
              className="font-display truncate text-[15px] font-bold tracking-tight"
              style={{ color: 'var(--ink-primary)' }}
            >
              Outflow Lens
            </div>
            <div
              className="truncate text-[11px]"
              style={{ color: 'var(--ink-muted)' }}
            >
              Personal obligation ledger
            </div>
          </div>
        </button>
        {closeOnPick && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="ol-btn-ghost p-1.5"
            aria-label="Close navigation menu"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id)
                if (closeOnPick) setMobileMenuOpen(false)
              }}
              aria-current={active ? 'page' : undefined}
              className="flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                color: active ? 'var(--accent-soft-text)' : 'var(--ink-secondary)',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'var(--bg-surface-hover)'
                  e.currentTarget.style.color = 'var(--ink-primary)'
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = 'var(--ink-secondary)'
                }
              }}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className="font-mono-num rounded-full px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor:
                      item.id === 'dashboard' && counts.overdue > 0
                        ? 'var(--status-overdue-bg)'
                        : active
                          ? 'var(--bg-surface)'
                          : 'var(--bg-surface-muted)',
                    color:
                      item.id === 'dashboard' && counts.overdue > 0
                        ? 'var(--status-overdue-fg)'
                        : active
                          ? 'var(--accent-soft-text)'
                          : 'var(--ink-muted)',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div
        className="border-t px-4 py-3 text-xs"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
      >
        <div className="flex items-center justify-between">
          <span>Local-first storage</span>
          <span className="font-mono-num">v1</span>
        </div>
      </div>
    </div>
  )

  return (
    <div
      className="flex min-h-dvh w-full"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Desktop Sidebar */}
      <aside
        className="hidden w-60 shrink-0 border-r lg:sticky lg:top-0 lg:block lg:h-dvh"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {renderSidebarNav(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 h-full w-68 max-w-[84vw] border-r"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-modal)',
            }}
          >
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header
          className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b px-3 sm:px-5 lg:px-7"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="ol-btn-ghost p-2 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors sm:max-w-xs"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
              aria-label="Search workspace (Ctrl+K)"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search workspace...</span>
              </span>
              <kbd
                className="hidden shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold sm:inline-block"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-secondary)',
                }}
              >
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Today's date */}
            <span
              className="hidden text-xs font-medium xl:inline-block"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {todayLabel}
            </span>

            {/* Cloud-sync status */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSyncPopoverOpen((v) => !v)}
                className="ol-btn-ghost hidden items-center gap-1.5 px-2 py-1.5 text-xs md:inline-flex"
                aria-expanded={syncPopoverOpen}
                aria-label="Storage and sync status"
              >
                <CloudOff className="h-3.5 w-3.5" style={{ color: 'var(--ink-muted)' }} />
                <span>Local only</span>
              </button>
              {syncPopoverOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setSyncPopoverOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="surface-popover absolute right-0 top-10 z-20 w-64 p-3.5 text-xs animate-fade-in">
                    <div
                      className="font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      Local-first storage active
                    </div>
                    <p
                      className="mt-1 leading-relaxed"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      Your data stays in this browser with no backend required. Export a JSON backup anytime in Settings.
                    </p>
                    <div
                      className="mt-2.5 border-t pt-2 font-mono-num text-[11px]"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {lastSavedAt
                        ? `Last saved: ${new Date(lastSavedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : 'No changes saved yet'}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Reminders Bell */}
            <button
              type="button"
              onClick={onOpenReminders}
              className="ol-btn-ghost relative p-2"
              aria-label={`Reminders (${unreadReminders} unread)`}
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadReminders > 0 && (
                <span
                  className="font-mono-num absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  style={{
                    backgroundColor: 'var(--status-overdue-dot)',
                    color: '#FFFFFF',
                  }}
                >
                  {unreadReminders > 9 ? '9+' : unreadReminders}
                </span>
              )}
            </button>

            {/* Primary Add new button — single Add button per screen */}
            <button
              type="button"
              id="topbar-add-new"
              onClick={onOpenAdd}
              className="ol-btn-primary px-3 py-1.5"
              aria-label="Add new item"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add new</span>
            </button>
          </div>
        </header>

        {/* Main Screen Container */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-7">
          {children}
        </main>
      </div>
    </div>
  )
}
