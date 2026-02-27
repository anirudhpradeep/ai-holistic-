'use client'

import useSWR from 'swr'
import { AppShell } from '@/components/app-shell'
import type { SkillData } from '@/lib/constants'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function ClientShell({ children }: { children: React.ReactNode }) {
  const { data } = useSWR<SkillData>('/api/skill-data', fetcher, {
    refreshInterval: 10000,
  })

  return <AppShell data={data ?? null}>{children}</AppShell>
}
