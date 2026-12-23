import type { AppSettings, OutflowState } from '../types/outflow'

/**
 * Isolated storage layer behind a clean adapter interface so a remote
 * backend (REST, SQL, Firestore, etc.) can replace localStorage later
 * without changing any application screen or hook.
 */
export interface StorageAdapter {
  readonly id: string
  readonly label: string
  load(): OutflowState
  save(state: OutflowState): OutflowState
  clear(): OutflowState
}

const STORAGE_KEY = 'outflow_lens_v1_state'

export const DEFAULT_SETTINGS: AppSettings = {
  themeFinish: 'porcelain',
  accentColor: 'cobalt',
  darkMode: false,
  currency: 'USD',
  dismissedReminderKeys: [],
}

export function createEmptyState(): OutflowState {
  return {
    version: 1,
    items: [],
    payments: [],
    settings: { ...DEFAULT_SETTINGS },
    lastSavedAt: null,
  }
}

class LocalStorageAdapter implements StorageAdapter {
  readonly id = 'local-storage'
  readonly label = 'Local only'

  load(): OutflowState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return createEmptyState()
      const parsed = JSON.parse(raw) as Partial<OutflowState>
      return {
        version: 1,
        items: Array.isArray(parsed.items) ? parsed.items : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings ?? {}),
          dismissedReminderKeys: Array.isArray(parsed.settings?.dismissedReminderKeys)
            ? parsed.settings.dismissedReminderKeys
            : [],
        },
        lastSavedAt:
          typeof parsed.lastSavedAt === 'string' ? parsed.lastSavedAt : null,
      }
    } catch {
      return createEmptyState()
    }
  }

  save(state: OutflowState): OutflowState {
    const next: OutflowState = {
      ...state,
      version: 1,
      lastSavedAt: new Date().toISOString(),
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage quota or private browsing fallback — return state in-memory
    }
    return next
  }

  clear(): OutflowState {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
    return createEmptyState()
  }
}

export const storage: StorageAdapter = new LocalStorageAdapter()
