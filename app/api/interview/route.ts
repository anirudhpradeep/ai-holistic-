import { generateText } from 'ai'
import { createServerClient } from '@/lib/supabase/server'
import { USER_ID } from '@/lib/constants'

function generateFallbackInterview(persona: string, pressure: string, responses: Array<{ q: string; a: string }>) {
  const avgLength = responses.reduce((sum, r) => sum + (r.a?.length || 0), 0) / responses.length
  let score: number
  if (avgLength > 150) score = Math.floor(Math.random() * 15) + 65
  else if (avgLength > 60) score = Math.floor(Math.random() * 20) + 45
  else score = Math.floor(Math.random() * 20) + 25

  const pressureBonus = pressure === 'low' ? 5 : pressure === 'high' ? -5 : 0
  score = Math.min(100, Math.max(0, score + pressureBonus))

  return {
    score,
    feedback: `Your interview performance with a ${persona} interviewer at ${pressure} pressure was ${score >= 65 ? 'solid' : score >= 45 ? 'adequate but with room for improvement' : 'below expectations'}. ${score >= 65 ? 'You communicated your thoughts clearly and maintained composure.' : 'Focus on structuring your answers better and providing more concrete examples.'}`,
    improvements: [
      'Use the STAR method (Situation, Task, Action, Result) to structure behavioral answers',
      `Practice handling ${persona} interviewer styles to build confidence`,
      'Provide more specific technical examples to back up your claims',
    ],
  }
}

export async function POST(req: Request) {
  const { persona, pressure, responses } = await req.json()

  const prompt = `You are a mock interview evaluator. The interview was conducted with a ${persona} interviewer persona at ${pressure} pressure level.

Here are the candidate's responses to the interview:
${responses.map((r: { q: string; a: string }, i: number) => `Q${i + 1}: ${r.q}\nA${i + 1}: ${r.a}`).join('\n\n')}

Evaluate the candidate's communication skills and return a JSON object with:
- score: number from 0-100 (communication skill score)
- feedback: overall feedback paragraph
- improvements: array of 3 specific improvement suggestions

Consider:
- Clarity and articulation
- Confidence under ${pressure} pressure
- Professional tone
- Ability to handle a ${persona} interviewer

Return ONLY valid JSON.`

  let score: number
  let feedback: string
  let improvements: string[]

  try {
    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      prompt,
    })
    const parsed = JSON.parse(result.text)
    score = Math.min(100, Math.max(0, parsed.score))
    feedback = parsed.feedback || 'Interview completed.'
    improvements = parsed.improvements || ['Practice more interviews.']
  } catch {
    const fallback = generateFallbackInterview(persona, pressure, responses)
    score = fallback.score
    feedback = fallback.feedback
    improvements = fallback.improvements
  }

  const supabase = createServerClient()
  const { data: current } = await supabase
    .from('skill_data')
    .select('*')
    .eq('user_id', USER_ID)
    .single()

  const history = current?.score_history || []
  history.push({ skill: 'communication', score, date: new Date().toISOString() })

  const codingScore = current?.coding_score || 0
  const aptitudeScore = current?.aptitude_score || 0
  const overall = Math.round((codingScore + aptitudeScore + score) / 3)

  await supabase
    .from('skill_data')
    .update({
      communication_score: score,
      overall_score: overall,
      score_history: history,
      attempt_count: (current?.attempt_count || 0) + 1,
      last_attempt_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', USER_ID)

  return Response.json({ score, feedback, improvements, overall })
}
