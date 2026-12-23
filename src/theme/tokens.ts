import type {
  AccentColorId,
  BillingCycle,
  CurrencyCode,
  ThemeFinishId,
} from '../types/outflow'

export interface SurfacePalette {
  canvas: string
  sidebar: string
  surface: string
  surfaceElevated: string
  surfaceMuted: string
  surfaceHover: string
  border: string
  borderStrong: string
  ink: string
  inkSecondary: string
  inkMuted: string
  shadowCard: string
  shadowPopover: string
  shadowModal: string
}

export interface ThemeFinishDefinition {
  id: ThemeFinishId
  name: string
  description: string
  swatchLight: [string, string, string]
  swatchDark: [string, string, string]
  light: SurfacePalette
  dark: SurfacePalette
}

export interface AccentColorDefinition {
  id: AccentColorId
  name: string
  light: {
    base: string
    hover: string
    soft: string
    softText: string
    ring: string
    onAccent: string
  }
  dark: {
    base: string
    hover: string
    soft: string
    softText: string
    ring: string
    onAccent: string
  }
}

export const THEME_FINISHES: ThemeFinishDefinition[] = [
  {
    id: 'porcelain',
    name: 'Porcelain',
    description: 'Crisp architectural stone & pure white surfaces',
    swatchLight: ['#F7F7F5', '#FFFFFF', '#141413'],
    swatchDark: ['#0E0F10', '#16181A', '#F4F4F2'],
    light: {
      canvas: '#F7F7F5',
      sidebar: '#F1F1EE',
      surface: '#FFFFFF',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#F3F3F0',
      surfaceHover: '#EBEBE7',
      border: '#E5E5E0',
      borderStrong: '#D2D2CA',
      ink: '#141413',
      inkSecondary: '#52524D',
      inkMuted: '#787871',
      shadowCard: '0 1px 2px rgba(20, 20, 19, 0.04), 0 0 0 1px rgba(20, 20, 19, 0.02)',
      shadowPopover: '0 10px 28px -6px rgba(20, 20, 19, 0.12), 0 2px 6px rgba(20, 20, 19, 0.06)',
      shadowModal: '0 24px 48px -12px rgba(20, 20, 19, 0.22)',
    },
    dark: {
      canvas: '#0E0F10',
      sidebar: '#121315',
      surface: '#16181A',
      surfaceElevated: '#1C1E21',
      surfaceMuted: '#1E2023',
      surfaceHover: '#24272B',
      border: '#272A2E',
      borderStrong: '#383C42',
      ink: '#F4F4F2',
      inkSecondary: '#B2B5BA',
      inkMuted: '#83878E',
      shadowCard: '0 1px 2px rgba(0, 0, 0, 0.35)',
      shadowPopover: '0 14px 32px rgba(0, 0, 0, 0.5)',
      shadowModal: '0 28px 60px rgba(0, 0, 0, 0.65)',
    },
  },
  {
    id: 'alabaster',
    name: 'Alabaster',
    description: 'Warm editorial paper with muted sepia ink',
    swatchLight: ['#F8F5EE', '#FFFDF9', '#1F1B16'],
    swatchDark: ['#141210', '#1C1916', '#F5EFE6'],
    light: {
      canvas: '#F8F5EE',
      sidebar: '#F1ECE2',
      surface: '#FFFDF9',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#F3EDE3',
      surfaceHover: '#EAE3D6',
      border: '#E5DDD0',
      borderStrong: '#D0C5B4',
      ink: '#1F1B16',
      inkSecondary: '#595147',
      inkMuted: '#807668',
      shadowCard: '0 1px 2px rgba(31, 27, 22, 0.05)',
      shadowPopover: '0 12px 28px -6px rgba(31, 27, 22, 0.13)',
      shadowModal: '0 24px 48px -12px rgba(31, 27, 22, 0.24)',
    },
    dark: {
      canvas: '#141210',
      sidebar: '#181512',
      surface: '#1C1916',
      surfaceElevated: '#231F1B',
      surfaceMuted: '#25211D',
      surfaceHover: '#2D2823',
      border: '#302A24',
      borderStrong: '#433B33',
      ink: '#F5EFE6',
      inkSecondary: '#BEB4A6',
      inkMuted: '#8E8477',
      shadowCard: '0 1px 2px rgba(0, 0, 0, 0.38)',
      shadowPopover: '0 14px 32px rgba(0, 0, 0, 0.52)',
      shadowModal: '0 28px 60px rgba(0, 0, 0, 0.68)',
    },
  },
  {
    id: 'glacier',
    name: 'Glacier',
    description: 'Cool Nordic mist with slate clarity',
    swatchLight: ['#F2F5F9', '#FAFBFD', '#101824'],
    swatchDark: ['#0B1016', '#121923', '#EEF3F9'],
    light: {
      canvas: '#F2F5F9',
      sidebar: '#EAEFF6',
      surface: '#FAFBFD',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#EDF2F7',
      surfaceHover: '#E2E9F2',
      border: '#DCE4EE',
      borderStrong: '#C4D1E0',
      ink: '#101824',
      inkSecondary: '#475569',
      inkMuted: '#6D7D92',
      shadowCard: '0 1px 2px rgba(16, 24, 36, 0.05)',
      shadowPopover: '0 12px 28px -6px rgba(16, 24, 36, 0.13)',
      shadowModal: '0 24px 48px -12px rgba(16, 24, 36, 0.22)',
    },
    dark: {
      canvas: '#0B1016',
      sidebar: '#0E141D',
      surface: '#121923',
      surfaceElevated: '#18212E',
      surfaceMuted: '#1A2432',
      surfaceHover: '#212D3F',
      border: '#243144',
      borderStrong: '#344660',
      ink: '#EEF3F9',
      inkSecondary: '#A8B8CD',
      inkMuted: '#788BA3',
      shadowCard: '0 1px 2px rgba(0, 0, 0, 0.42)',
      shadowPopover: '0 14px 34px rgba(0, 0, 0, 0.55)',
      shadowModal: '0 28px 60px rgba(0, 0, 0, 0.7)',
    },
  },
  {
    id: 'sage',
    name: 'Sage Linen',
    description: 'Quiet mineral green with calm focus',
    swatchLight: ['#F2F5F2', '#FAFDFB', '#131D16'],
    swatchDark: ['#0C120E', '#131C16', '#EDF4EF'],
    light: {
      canvas: '#F2F5F2',
      sidebar: '#EAEFEA',
      surface: '#FAFDFB',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#EDF2EE',
      surfaceHover: '#E2EAE3',
      border: '#DBE4DC',
      borderStrong: '#C2D1C4',
      ink: '#131D16',
      inkSecondary: '#46584B',
      inkMuted: '#6C8072',
      shadowCard: '0 1px 2px rgba(19, 29, 22, 0.05)',
      shadowPopover: '0 12px 28px -6px rgba(19, 29, 22, 0.12)',
      shadowModal: '0 24px 48px -12px rgba(19, 29, 22, 0.22)',
    },
    dark: {
      canvas: '#0C120E',
      sidebar: '#101712',
      surface: '#131C16',
      surfaceElevated: '#19241D',
      surfaceMuted: '#1B271F',
      surfaceHover: '#223127',
      border: '#25362B',
      borderStrong: '#364E3E',
      ink: '#EDF4EF',
      inkSecondary: '#A8BBAE',
      inkMuted: '#788E7F',
      shadowCard: '0 1px 2px rgba(0, 0, 0, 0.4)',
      shadowPopover: '0 14px 34px rgba(0, 0, 0, 0.54)',
      shadowModal: '0 28px 60px rgba(0, 0, 0, 0.7)',
    },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    description: 'Studio matte grey for high-density tables',
    swatchLight: ['#ECEEF0', '#F8F9FA', '#121518'],
    swatchDark: ['#111316', '#191C20', '#F1F3F5'],
    light: {
      canvas: '#ECEEF0',
      sidebar: '#E4E7EA',
      surface: '#F8F9FA',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#EAECEF',
      surfaceHover: '#DFE3E7',
      border: '#D7DCE1',
      borderStrong: '#BCC4CC',
      ink: '#121518',
      inkSecondary: '#4B535C',
      inkMuted: '#707A85',
      shadowCard: '0 1px 2px rgba(18, 21, 24, 0.06)',
      shadowPopover: '0 12px 28px -6px rgba(18, 21, 24, 0.14)',
      shadowModal: '0 24px 48px -12px rgba(18, 21, 24, 0.25)',
    },
    dark: {
      canvas: '#111316',
      sidebar: '#15181C',
      surface: '#191C20',
      surfaceElevated: '#202429',
      surfaceMuted: '#22262C',
      surfaceHover: '#2A2F36',
      border: '#2D323A',
      borderStrong: '#404752',
      ink: '#F1F3F5',
      inkSecondary: '#B3BAC3',
      inkMuted: '#828B96',
      shadowCard: '0 1px 2px rgba(0, 0, 0, 0.4)',
      shadowPopover: '0 14px 32px rgba(0, 0, 0, 0.54)',
      shadowModal: '0 28px 60px rgba(0, 0, 0, 0.7)',
    },
  },
  {
    id: 'sandstone',
    name: 'Sandstone',
    description: 'Sun-warmed architectural clay and linen',
    swatchLight: ['#F4EFE8', '#FCF9F5', '#231C16'],
    swatchDark: ['#16120F', '#201B16', '#F6EFE7'],
    light: {
      canvas: '#F4EFE8',
      sidebar: '#ECE4DA',
      surface: '#FCF9F5',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#EFE8DF',
      surfaceHover: '#E6DDD1',
      border: '#E1D6C7',
      borderStrong: '#CBBBA6',
      ink: '#231C16',
      inkSecondary: '#5F5145',
      inkMuted: '#867567',
      shadowCard: '0 1px 2px rgba(35, 28, 22, 0.05)',
      shadowPopover: '0 12px 28px -6px rgba(35, 28, 22, 0.13)',
      shadowModal: '0 24px 48px -12px rgba(35, 28, 22, 0.24)',
    },
    dark: {
      canvas: '#16120F',
      sidebar: '#1B1612',
      surface: '#201B16',
      surfaceElevated: '#27211B',
      surfaceMuted: '#2A231D',
      surfaceHover: '#332B24',
      border: '#372E26',
      borderStrong: '#4C4035',
      ink: '#F6EFE7',
      inkSecondary: '#C2B4A6',
      inkMuted: '#928375',
      shadowCard: '0 1px 2px rgba(0, 0, 0, 0.42)',
      shadowPopover: '0 14px 32px rgba(0, 0, 0, 0.55)',
      shadowModal: '0 28px 60px rgba(0, 0, 0, 0.7)',
    },
  },
  {
    id: 'contrast',
    name: 'High Contrast',
    description: 'Crisp monochrome framing with defined borders',
    swatchLight: ['#FFFFFF', '#FFFFFF', '#0A0A0A'],
    swatchDark: ['#050506', '#0E0F11', '#FFFFFF'],
    light: {
      canvas: '#FFFFFF',
      sidebar: '#F8F8F8',
      surface: '#FFFFFF',
      surfaceElevated: '#FFFFFF',
      surfaceMuted: '#F2F2F2',
      surfaceHover: '#E8E8E8',
      border: '#C8C8C8',
      borderStrong: '#8C8C8C',
      ink: '#0A0A0A',
      inkSecondary: '#363636',
      inkMuted: '#5C5C5C',
      shadowCard: '0 1px 0 rgba(10, 10, 10, 0.08)',
      shadowPopover: '0 10px 26px rgba(10, 10, 10, 0.18)',
      shadowModal: '0 24px 48px rgba(10, 10, 10, 0.28)',
    },
    dark: {
      canvas: '#050506',
      sidebar: '#0A0B0D',
      surface: '#0E0F11',
      surfaceElevated: '#15171A',
      surfaceMuted: '#17191D',
      surfaceHover: '#202329',
      border: '#343840',
      borderStrong: '#565C68',
      ink: '#FFFFFF',
      inkSecondary: '#D1D5DB',
      inkMuted: '#9CA3AF',
      shadowCard: '0 1px 0 rgba(255, 255, 255, 0.06)',
      shadowPopover: '0 14px 32px rgba(0, 0, 0, 0.7)',
      shadowModal: '0 28px 64px rgba(0, 0, 0, 0.85)',
    },
  },
]

export const ACCENT_COLORS: AccentColorDefinition[] = [
  {
    id: 'cobalt',
    name: 'Cobalt',
    light: { base: '#1D4ED8', hover: '#1E40AF', soft: '#EFF6FF', softText: '#1D4ED8', ring: 'rgba(29, 78, 216, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#3B82F6', hover: '#60A5FA', soft: 'rgba(59, 130, 246, 0.16)', softText: '#93C5FD', ring: 'rgba(96, 165, 250, 0.36)', onAccent: '#0B1220' },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    light: { base: '#047857', hover: '#065F46', soft: '#ECFDF5', softText: '#047857', ring: 'rgba(4, 120, 87, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#10B981', hover: '#34D399', soft: 'rgba(16, 185, 129, 0.16)', softText: '#6EE7B7', ring: 'rgba(52, 211, 153, 0.36)', onAccent: '#052016' },
  },
  {
    id: 'teal',
    name: 'Teal',
    light: { base: '#0F766E', hover: '#115E59', soft: '#F0FDFA', softText: '#0F766E', ring: 'rgba(15, 118, 110, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#14B8A6', hover: '#2DD4BF', soft: 'rgba(20, 184, 166, 0.16)', softText: '#5EEAD4', ring: 'rgba(45, 212, 191, 0.36)', onAccent: '#04201E' },
  },
  {
    id: 'amber',
    name: 'Amber',
    light: { base: '#B45309', hover: '#92400E', soft: '#FFFBEB', softText: '#B45309', ring: 'rgba(180, 83, 9, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#F59E0B', hover: '#FBBF24', soft: 'rgba(245, 158, 11, 0.16)', softText: '#FCD34D', ring: 'rgba(251, 191, 36, 0.36)', onAccent: '#231502' },
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    light: { base: '#C2410C', hover: '#9A3412', soft: '#FFF7ED', softText: '#C2410C', ring: 'rgba(194, 65, 12, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#F97316', hover: '#FB923C', soft: 'rgba(249, 115, 22, 0.16)', softText: '#FDBA74', ring: 'rgba(251, 146, 60, 0.36)', onAccent: '#240F03' },
  },
  {
    id: 'crimson',
    name: 'Crimson',
    light: { base: '#BE123C', hover: '#9F1239', soft: '#FFF1F2', softText: '#BE123C', ring: 'rgba(190, 18, 60, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#F43F5E', hover: '#FB7185', soft: 'rgba(244, 63, 94, 0.16)', softText: '#FDA4AF', ring: 'rgba(251, 113, 133, 0.36)', onAccent: '#24060D' },
  },
  {
    id: 'indigo',
    name: 'Indigo',
    light: { base: '#3730A3', hover: '#312E81', soft: '#EEF2FF', softText: '#3730A3', ring: 'rgba(55, 48, 163, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#818CF8', hover: '#A5B4FC', soft: 'rgba(129, 140, 248, 0.16)', softText: '#C7D2FE', ring: 'rgba(165, 180, 252, 0.36)', onAccent: '#11102B' },
  },
  {
    id: 'cyan',
    name: 'Cyan',
    light: { base: '#0E7490', hover: '#155E75', soft: '#ECFEFF', softText: '#0E7490', ring: 'rgba(14, 116, 144, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#06B6D4', hover: '#22D3EE', soft: 'rgba(6, 182, 212, 0.16)', softText: '#67E8F9', ring: 'rgba(34, 211, 238, 0.36)', onAccent: '#031E24' },
  },
  {
    id: 'forest',
    name: 'Forest',
    light: { base: '#15803D', hover: '#166534', soft: '#F0FDF4', softText: '#15803D', ring: 'rgba(21, 128, 61, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#22C55E', hover: '#4ADE80', soft: 'rgba(34, 197, 94, 0.16)', softText: '#86EFAC', ring: 'rgba(74, 222, 128, 0.36)', onAccent: '#05210F' },
  },
  {
    id: 'ochre',
    name: 'Ochre',
    light: { base: '#A16207', hover: '#854D0E', soft: '#FEFCE8', softText: '#A16207', ring: 'rgba(161, 98, 7, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#EAB308', hover: '#FACC15', soft: 'rgba(234, 179, 8, 0.16)', softText: '#FDE047', ring: 'rgba(250, 204, 21, 0.36)', onAccent: '#211902' },
  },
  {
    id: 'rosewood',
    name: 'Rosewood',
    light: { base: '#9D174D', hover: '#831843', soft: '#FDF2F8', softText: '#9D174D', ring: 'rgba(157, 23, 77, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#EC4899', hover: '#F472B6', soft: 'rgba(236, 72, 153, 0.16)', softText: '#F9A8D4', ring: 'rgba(244, 114, 182, 0.36)', onAccent: '#240717' },
  },
  {
    id: 'slate',
    name: 'Slate',
    light: { base: '#334155', hover: '#1E293B', soft: '#F1F5F9', softText: '#334155', ring: 'rgba(51, 65, 85, 0.28)', onAccent: '#FFFFFF' },
    dark: { base: '#94A3B8', hover: '#CBD5E1', soft: 'rgba(148, 163, 184, 0.16)', softText: '#E2E8F0', ring: 'rgba(203, 213, 225, 0.36)', onAccent: '#0F172A' },
  },
]

export const CATEGORY_CHART_PALETTE = [
  '#1D4ED8',
  '#0F766E',
  '#C2410C',
  '#B45309',
  '#BE123C',
  '#0E7490',
  '#15803D',
  '#3730A3',
  '#9D174D',
  '#475569',
]

export const SUBSCRIPTION_CATEGORIES = [
  'Software & SaaS',
  'Streaming & Media',
  'Cloud & Hosting',
  'Utilities & Telecom',
  'Fitness & Health',
  'News & Reading',
  'Finance & Banking',
  'Memberships',
  'Other',
]

export const LIFE_ADMIN_CATEGORIES = [
  'Insurance',
  'Identity & Passports',
  'Vehicle & Transit',
  'Housing & Lease',
  'Taxes & Filing',
  'Health & Dental',
  'Domains & Certificates',
  'Warranties & Maintenance',
  'Other',
]

export const BILLING_CYCLES: { value: BillingCycle; label: string; short: string }[] = [
  { value: 'weekly', label: 'Weekly', short: '/wk' },
  { value: 'biweekly', label: 'Every 2 weeks', short: '/2wk' },
  { value: 'monthly', label: 'Monthly', short: '/mo' },
  { value: 'quarterly', label: 'Quarterly', short: '/qtr' },
  { value: 'semiannual', label: 'Every 6 months', short: '/6mo' },
  { value: 'annual', label: 'Annual', short: '/yr' },
  { value: 'one_time', label: 'One-time', short: 'once' },
]

export const CURRENCIES: {
  code: CurrencyCode
  symbol: string
  name: string
  rateToUSD: number
}[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rateToUSD: 1 },
  { code: 'EUR', symbol: '€', name: 'Euro', rateToUSD: 1.08 },
  { code: 'GBP', symbol: '£', name: 'British Pound', rateToUSD: 1.27 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateToUSD: 0.0118 },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', rateToUSD: 0.72 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rateToUSD: 0.65 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rateToUSD: 0.0066 },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', rateToUSD: 1.13 },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', rateToUSD: 0.74 },
]

export function applyThemeTokens(
  themeFinish: ThemeFinishId,
  accentColor: AccentColorId,
  darkMode: boolean
): void {
  const finish =
    THEME_FINISHES.find((f) => f.id === themeFinish) ?? THEME_FINISHES[0]
  const accent =
    ACCENT_COLORS.find((a) => a.id === accentColor) ?? ACCENT_COLORS[0]

  const palette = darkMode ? finish.dark : finish.light
  const accentTokens = darkMode ? accent.dark : accent.light

  const root = document.documentElement
  root.dataset.theme = darkMode ? 'dark' : 'light'
  root.dataset.finish = finish.id
  root.dataset.accent = accent.id

  root.style.setProperty('--bg-canvas', palette.canvas)
  root.style.setProperty('--bg-sidebar', palette.sidebar)
  root.style.setProperty('--bg-surface', palette.surface)
  root.style.setProperty('--bg-surface-elevated', palette.surfaceElevated)
  root.style.setProperty('--bg-surface-muted', palette.surfaceMuted)
  root.style.setProperty('--bg-surface-hover', palette.surfaceHover)
  root.style.setProperty('--border-subtle', palette.border)
  root.style.setProperty('--border-strong', palette.borderStrong)
  root.style.setProperty('--ink-primary', palette.ink)
  root.style.setProperty('--ink-secondary', palette.inkSecondary)
  root.style.setProperty('--ink-muted', palette.inkMuted)
  root.style.setProperty('--shadow-card', palette.shadowCard)
  root.style.setProperty('--shadow-popover', palette.shadowPopover)
  root.style.setProperty('--shadow-modal', palette.shadowModal)

  root.style.setProperty('--accent', accentTokens.base)
  root.style.setProperty('--accent-hover', accentTokens.hover)
  root.style.setProperty('--accent-soft', accentTokens.soft)
  root.style.setProperty('--accent-soft-text', accentTokens.softText)
  root.style.setProperty('--accent-ring', accentTokens.ring)
  root.style.setProperty('--accent-on', accentTokens.onAccent)

  // Semantic status tokens calibrated for light & dark contrast
  if (darkMode) {
    root.style.setProperty('--status-active-bg', 'rgba(16, 185, 129, 0.14)')
    root.style.setProperty('--status-active-fg', '#6EE7B7')
    root.style.setProperty('--status-active-dot', '#10B981')

    root.style.setProperty('--status-paused-bg', 'rgba(148, 163, 184, 0.16)')
    root.style.setProperty('--status-paused-fg', '#CBD5E1')
    root.style.setProperty('--status-paused-dot', '#94A3B8')

    root.style.setProperty('--status-overdue-bg', 'rgba(244, 63, 94, 0.16)')
    root.style.setProperty('--status-overdue-fg', '#FDA4AF')
    root.style.setProperty('--status-overdue-dot', '#F43F5E')

    root.style.setProperty('--status-expired-bg', 'rgba(245, 158, 11, 0.16)')
    root.style.setProperty('--status-expired-fg', '#FCD34D')
    root.style.setProperty('--status-expired-dot', '#F59E0B')
  } else {
    root.style.setProperty('--status-active-bg', '#ECFDF5')
    root.style.setProperty('--status-active-fg', '#047857')
    root.style.setProperty('--status-active-dot', '#10B981')

    root.style.setProperty('--status-paused-bg', '#F1F5F9')
    root.style.setProperty('--status-paused-fg', '#475569')
    root.style.setProperty('--status-paused-dot', '#64748B')

    root.style.setProperty('--status-overdue-bg', '#FFF1F2')
    root.style.setProperty('--status-overdue-fg', '#BE123C')
    root.style.setProperty('--status-overdue-dot', '#E11D48')

    root.style.setProperty('--status-expired-bg', '#FFFBEB')
    root.style.setProperty('--status-expired-fg', '#B45309')
    root.style.setProperty('--status-expired-dot', '#D97706')
  }
}
