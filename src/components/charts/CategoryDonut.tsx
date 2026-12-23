import { useState } from 'react'
import { CATEGORY_CHART_PALETTE } from '../../theme/tokens'
import type { CurrencyCode } from '../../types/outflow'
import { formatMoney } from '../../utils/calculations'

export interface CategorySlice {
  category: string
  amount: number
  count: number
}

interface CategoryDonutProps {
  slices: CategorySlice[]
  currency: CurrencyCode
  centerLabel?: string
}

export function CategoryDonut({
  slices,
  currency,
  centerLabel = 'Monthly est.',
}: CategoryDonutProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const total = slices.reduce((sum, s) => sum + s.amount, 0)

  const radius = 64
  const strokeWidth = 18
  const circumference = 2 * Math.PI * radius

  let cumulativeOffset = 0
  const segments = slices.map((slice, idx) => {
    const fraction = total > 0 ? slice.amount / total : 0
    const dashLength = fraction * circumference
    const gap = slices.length > 1 ? 2.5 : 0
    const segment = {
      ...slice,
      color: CATEGORY_CHART_PALETTE[idx % CATEGORY_CHART_PALETTE.length],
      fraction,
      dashArray: `${Math.max(0, dashLength - gap)} ${circumference}`,
      dashOffset: -cumulativeOffset,
    }
    cumulativeOffset += dashLength
    return segment
  })

  const activeSlice = hoveredIndex !== null ? segments[hoveredIndex] : null

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative h-44 w-44 shrink-0">
        <svg
          viewBox="0 0 168 168"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label="Monthly breakdown by category chart"
        >
          <circle
            cx="84"
            cy="84"
            r={radius}
            fill="none"
            stroke="var(--bg-surface-muted)"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg, idx) => (
            <circle
              key={seg.category}
              cx="84"
              cy="84"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={hoveredIndex === idx ? strokeWidth + 3 : strokeWidth}
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              strokeLinecap="butt"
              className="cursor-pointer transition-all duration-150"
              style={{
                opacity:
                  hoveredIndex !== null && hoveredIndex !== idx ? 0.35 : 1,
              }}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span
            className="truncate text-[11px] font-medium"
            style={{ color: 'var(--ink-muted)' }}
          >
            {activeSlice ? activeSlice.category : centerLabel}
          </span>
          <span
            className="font-mono-num mt-0.5 text-base font-bold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {formatMoney(activeSlice ? activeSlice.amount : total, currency)}
          </span>
          {activeSlice && (
            <span
              className="font-mono-num text-[11px]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {(activeSlice.fraction * 100).toFixed(0)}%
            </span>
          )}
        </div>
      </div>

      <div className="w-full min-w-0 flex-1 space-y-2">
        {segments.map((seg, idx) => (
          <button
            key={seg.category}
            type="button"
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
            onFocus={() => setHoveredIndex(idx)}
            onBlur={() => setHoveredIndex(null)}
            className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors"
            style={{
              backgroundColor:
                hoveredIndex === idx ? 'var(--bg-surface-hover)' : 'transparent',
            }}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span
                className="truncate font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                {seg.category}
              </span>
            </span>
            <span className="font-mono-num flex shrink-0 items-center gap-2">
              <span style={{ color: 'var(--ink-muted)' }}>
                {(seg.fraction * 100).toFixed(0)}%
              </span>
              <span className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {formatMoney(seg.amount, currency)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
