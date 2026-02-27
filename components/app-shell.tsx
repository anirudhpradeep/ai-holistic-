'use client'

import { Sidebar } from '@/components/sidebar'
import { DarkModeToggle } from '@/components/dark-mode-toggle'
import { BurnoutIndicator } from '@/components/burnout-indicator'
import type { SkillData } from '@/lib/constants'

export function AppShell({ children, data }: { children: React.ReactNode; data: SkillData | null }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="ml-56 flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center justify-end gap-2 border-b border-border bg-background/80 px-4 backdrop-blur-sm">
          <BurnoutIndicator data={data} />
          <DarkModeToggle />
        </header>
        <main className="flex-1 p-4">
          {children}
        </main>
      </div>
    </div>
  )
}
