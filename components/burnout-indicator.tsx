'use client'

import { useState } from 'react'
import { Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SkillData } from '@/lib/constants'

function getBurnoutStatus(data: SkillData | null): { level: 'low' | 'moderate' | 'high'; message: string; suggestion: string } {
  if (!data) return { level: 'low', message: 'No data yet', suggestion: 'Start by taking an assessment.' }

  const history = data.score_history || []
  const attempts = data.attempt_count || 0

  // Check for dropping scores
  let dropping = false
  if (history.length >= 3) {
    const recent = history.slice(-3)
    dropping = recent[2]?.score < recent[0]?.score
  }

  if (attempts > 10 && dropping) {
    return {
      level: 'high',
      message: 'High burnout risk detected',
      suggestion: 'Take a break. Consider revisiting fundamentals or switching to a lighter skill area.',
    }
  }
  if (attempts > 5 || dropping) {
    return {
      level: 'moderate',
      message: 'Moderate activity detected',
      suggestion: 'Pace yourself. Try spaced practice sessions for better retention.',
    }
  }
  return {
    level: 'low',
    message: 'You are doing well',
    suggestion: 'Keep a steady rhythm. Consistency beats intensity.',
  }
}

export function BurnoutIndicator({ data }: { data: SkillData | null }) {
  const [open, setOpen] = useState(false)
  const status = getBurnoutStatus(data)

  const color = {
    low: 'text-chart-2',
    moderate: 'text-chart-4',
    high: 'text-destructive',
  }[status.level]

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button className={cn('flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card transition-colors hover:bg-accent', color)} aria-label="Burnout indicator">
        <Flame className="h-4 w-4" />
      </button>

      <div
        className={cn(
          'absolute right-0 top-10 z-50 w-64 rounded border border-border bg-popover p-3 text-popover-foreground shadow-md transition-all duration-150',
          open ? 'scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0'
        )}
      >
        <p className={cn('text-xs font-semibold', color)}>{status.message}</p>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{status.suggestion}</p>
      </div>
    </div>
  )
}
