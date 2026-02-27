'use client'

import { useState } from 'react'
import { Loader2, Target } from 'lucide-react'

interface CareerData {
  readiness: number
  analysis: {
    jobReadiness: string
    skillGaps: string[]
    priorityImprovements: string[]
  }
}

export function CareerReadinessContent() {
  const [data, setData] = useState<CareerData | null>(null)
  const [loading, setLoading] = useState(false)

  const analyze = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/career-readiness')
      const result = await res.json()
      setData(result)
    } catch {
      setData({
        readiness: 0,
        analysis: {
          jobReadiness: 'Unable to fetch data.',
          skillGaps: ['Try again later'],
          priorityImprovements: ['Ensure assessments are completed first'],
        },
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-lg font-semibold">Career Readiness</h1>
      <p className="mt-0.5 text-xs text-muted-foreground">
        AI-powered analysis of your job readiness based on assessment scores.
      </p>

      {!data && (
        <button
          onClick={analyze}
          disabled={loading}
          className="mt-4 flex items-center gap-2 rounded border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Target className="h-3.5 w-3.5" />}
          {loading ? 'Analyzing...' : 'Analyze Career Readiness'}
        </button>
      )}

      {data && (
        <div className="mt-4 space-y-4">
          <div className="rounded border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">Readiness Percentage</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-4xl font-bold text-foreground">{data.readiness}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-sm bg-secondary">
              <div
                className="h-full rounded-sm bg-chart-1 transition-all duration-500"
                style={{ width: `${data.readiness}%` }}
              />
            </div>
          </div>

          <div className="rounded border border-border bg-card p-4">
            <p className="text-xs font-semibold text-card-foreground">Job Readiness Assessment</p>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              {data.analysis.jobReadiness}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded border border-border bg-card p-4">
              <p className="text-xs font-semibold text-destructive-foreground">Skill Gaps</p>
              <ul className="mt-1.5 space-y-1">
                {data.analysis.skillGaps.map((gap, i) => (
                  <li key={i} className="text-xs text-muted-foreground leading-relaxed">{gap}</li>
                ))}
              </ul>
            </div>
            <div className="rounded border border-border bg-card p-4">
              <p className="text-xs font-semibold text-chart-2">Priority Improvements</p>
              <ul className="mt-1.5 space-y-1">
                {data.analysis.priorityImprovements.map((item, i) => (
                  <li key={i} className="text-xs text-muted-foreground leading-relaxed">{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <button
            onClick={() => setData(null)}
            className="rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            Re-analyze
          </button>
        </div>
      )}
    </div>
  )
}
