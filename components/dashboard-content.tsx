'use client'

import useSWR from 'swr'
import { ScoreCard } from '@/components/score-card'
import type { SkillData } from '@/lib/constants'
import { Loader2 } from 'lucide-react'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function DashboardContent() {
  const { data, isLoading } = useSWR<SkillData>('/api/skill-data', fetcher, {
    refreshInterval: 5000,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const coding = data?.coding_score ?? 0
  const aptitude = data?.aptitude_score ?? 0
  const communication = data?.communication_score ?? 0
  const overall = data?.overall_score ?? 0

  return (
    <div>
      <h1 className="text-lg font-semibold text-balance">Dashboard</h1>
      <p className="mt-0.5 text-xs text-muted-foreground">Your skill overview. Click a score for AI-powered insight.</p>

      <div className="mt-4 grid grid-cols-4 gap-3">
        <ScoreCard skill="overall" score={overall} label="Overall" color="text-foreground" />
        <ScoreCard skill="coding" score={coding} label="Coding (C)" color="text-chart-1" />
        <ScoreCard skill="aptitude" score={aptitude} label="Aptitude" color="text-chart-2" />
        <ScoreCard skill="communication" score={communication} label="Communication" color="text-chart-4" />
      </div>
    </div>
  )
}
