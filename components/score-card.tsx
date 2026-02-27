'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Loader2, X } from 'lucide-react'
import type { SkillName } from '@/lib/constants'

interface InsightData {
  strengths: string[]
  weaknesses: string[]
  improvements: string[]
  focusAreas: string[]
}

export function ScoreCard({
  skill,
  score,
  label,
  color,
}: {
  skill: SkillName | 'overall'
  score: number
  label: string
  color: string
}) {
  const [insight, setInsight] = useState<InsightData | null>(null)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)

  const handleClick = async () => {
    if (skill === 'overall') return
    if (insight) {
      setOpen(true)
      return
    }
    setLoading(true)
    setOpen(true)
    try {
      const res = await fetch('/api/ai-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill, score }),
      })
      const data = await res.json()
      setInsight(data)
    } catch {
      setInsight({
        strengths: ['Assessment completed'],
        weaknesses: ['Unable to generate detailed insights'],
        improvements: ['Try again later'],
        focusAreas: ['Continue practicing'],
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={handleClick}
        disabled={skill === 'overall'}
        className={cn(
          'flex flex-col items-center gap-1 rounded border border-border bg-card p-4 text-card-foreground transition-all',
          skill !== 'overall' && 'cursor-pointer hover:border-ring hover:shadow-sm'
        )}
      >
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={cn('text-3xl font-bold', color)}>{score}</span>
        <span className="text-xs text-muted-foreground">/100</span>
        {skill !== 'overall' && (
          <span className="mt-1 text-[10px] text-muted-foreground">Click for AI insight</span>
        )}
      </button>

      {open && skill !== 'overall' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div
            className="relative mx-4 w-full max-w-lg rounded border border-border bg-card p-5 text-card-foreground shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-sm font-semibold">{label} - AI Insight</h3>
            <p className={cn('text-2xl font-bold mt-1', color)}>{score}/100</p>

            {loading ? (
              <div className="flex items-center gap-2 py-8 justify-center text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Generating insight...</span>
              </div>
            ) : insight ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <InsightSection title="Strengths" items={insight.strengths} color="text-chart-2" />
                <InsightSection title="Weaknesses" items={insight.weaknesses} color="text-destructive-foreground" />
                <InsightSection title="Improvements" items={insight.improvements} color="text-chart-1" />
                <InsightSection title="Focus Areas" items={insight.focusAreas} color="text-chart-4" />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  )
}

function InsightSection({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div>
      <h4 className={cn('text-xs font-semibold mb-1', color)}>{title}</h4>
      <ul className="space-y-0.5">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-muted-foreground leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
