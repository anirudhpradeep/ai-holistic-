'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  FileCode2,
  BrainCircuit,
  MessageSquare,
  Mic,
  ChevronDown,
  Target,
  BookOpen,
  Zap,
} from 'lucide-react'

const assessmentItems = [
  { label: 'Coding', href: '/assessment/coding', icon: FileCode2 },
  { label: 'Aptitude', href: '/assessment/aptitude', icon: BrainCircuit },
  { label: 'Communication', href: '/assessment/communication', icon: MessageSquare },
  { label: 'Interview', href: '/assessment/interview', icon: Mic },
]

export function Sidebar() {
  const pathname = usePathname()
  const [assessmentOpen, setAssessmentOpen] = useState(
    pathname.startsWith('/assessment')
  )

  const isActive = (href: string) => pathname === href

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-56 flex-col border-r border-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-12 items-center gap-2 border-b border-border px-4">
        <Zap className="h-5 w-5 text-chart-1" />
        <span className="text-sm font-semibold tracking-tight">SkillForge AI</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <Link
          href="/"
          className={cn(
            'flex items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors',
            isActive('/') ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
          )}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Link>

        <div className="mt-1">
          <button
            onClick={() => setAssessmentOpen(!assessmentOpen)}
            className={cn(
              'flex w-full items-center justify-between rounded px-3 py-2 text-sm font-medium transition-colors',
              pathname.startsWith('/assessment') ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
            )}
          >
            <span className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4" />
              Assessment
            </span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-200',
                assessmentOpen && 'rotate-180'
              )}
            />
          </button>

          <div
            className={cn(
              'overflow-hidden transition-all duration-200',
              assessmentOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'
            )}
          >
            <div className="ml-4 border-l border-border pl-2 pt-1">
              {assessmentItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 rounded px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive(item.href)
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <Link
          href="/career-readiness"
          className={cn(
            'mt-1 flex items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors',
            isActive('/career-readiness') ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
          )}
        >
          <Target className="h-4 w-4" />
          Career Readiness
        </Link>

        <Link
          href="/practice"
          className={cn(
            'mt-1 flex items-center gap-2 rounded px-3 py-2 text-sm font-medium transition-colors',
            isActive('/practice') ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
          )}
        >
          <BookOpen className="h-4 w-4" />
          Practice
        </Link>
      </nav>
    </aside>
  )
}
