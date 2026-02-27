export const USER_ID = 'demo_user'

export const SKILLS = ['coding', 'aptitude', 'communication'] as const
export type SkillName = (typeof SKILLS)[number]

export interface SkillData {
  id: string
  user_id: string
  coding_score: number
  aptitude_score: number
  communication_score: number
  overall_score: number
  practice_content: string | null
  practice_url: string | null
  attempt_count: number
  last_attempt_at: string | null
  score_history: Array<{ skill: string; score: number; date: string }>
  created_at: string
  updated_at: string
}

export const PERSONA_OPTIONS = ['Friendly', 'Neutral', 'High-pressure'] as const
export const PRESSURE_OPTIONS = ['Low', 'Medium', 'High'] as const
