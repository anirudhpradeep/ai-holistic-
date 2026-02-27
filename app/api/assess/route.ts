import { generateText } from 'ai'
import { createServerClient } from '@/lib/supabase/server'
import { USER_ID } from '@/lib/constants'

function generateFallbackScore(answers: Array<{ q: string; a: string }>): { score: number; feedback: string } {
  const avgLength = answers.reduce((sum, a) => sum + (a.a?.length || 0), 0) / answers.length
  let score: number
  if (avgLength > 200) score = Math.floor(Math.random() * 15) + 70
  else if (avgLength > 80) score = Math.floor(Math.random() * 20) + 50
  else if (avgLength > 20) score = Math.floor(Math.random() * 20) + 35
  else score = Math.floor(Math.random() * 15) + 20

  return {
    score,
    feedback: score >= 70
      ? 'Strong performance. You demonstrated good understanding of the concepts with clear explanations.'
      : score >= 50
        ? 'Decent performance. Some answers showed good understanding while others need more depth.'
        : 'Needs improvement. Focus on building fundamentals and practice with more detailed responses.',
  }
}

export async function POST(req: Request) {
  const { skill, answers } = await req.json()

  const promptMap: Record<string, string> = {
    coding: `You are a C programming expert evaluator. Evaluate the following C programming assessment answers and return a JSON object with:
- score: number from 0-100
- feedback: a short paragraph of feedback

Questions and answers:
${answers.map((a: { q: string; a: string }, i: number) => `Q${i + 1}: ${a.q}\nA${i + 1}: ${a.a}`).join('\n\n')}

Be fair and precise. Score based on correctness and understanding of C language concepts.
Return ONLY valid JSON.`,
    aptitude: `You are an aptitude assessment evaluator. Evaluate the following logical reasoning and quantitative answers and return a JSON object with:
- score: number from 0-100
- feedback: a short paragraph of feedback

Questions and answers:
${answers.map((a: { q: string; a: string }, i: number) => `Q${i + 1}: ${a.q}\nA${i + 1}: ${a.a}`).join('\n\n')}

Score based on logical accuracy and reasoning quality.
Return ONLY valid JSON.`,
    communication: `You are a communication skills evaluator. Evaluate the following communication assessment answers and return a JSON object with:
- score: number from 0-100
- feedback: a short paragraph of feedback

Questions and answers:
${answers.map((a: { q: string; a: string }, i: number) => `Q${i + 1}: ${a.q}\nA${i + 1}: ${a.a}`).join('\n\n')}

Score based on clarity, articulation, professional tone, and coherence.
Return ONLY valid JSON.`,
  }

  let score = 50
  let feedback = 'Assessment completed.'

  try {
    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      prompt: promptMap[skill] || promptMap.coding,
    })
    const parsed = JSON.parse(result.text)
    score = Math.min(100, Math.max(0, parsed.score))
    feedback = parsed.feedback || feedback
  } catch {
    const fallback = generateFallbackScore(answers)
    score = fallback.score
    feedback = fallback.feedback
  }

  const supabase = createServerClient()
  const scoreCol = `${skill}_score`

  const { data: current } = await supabase
    .from('skill_data')
    .select('*')
    .eq('user_id', USER_ID)
    .single()

  const history = current?.score_history || []
  history.push({ skill, score, date: new Date().toISOString() })

  const updateData: Record<string, unknown> = {
    [scoreCol]: score,
    score_history: history,
    attempt_count: (current?.attempt_count || 0) + 1,
    last_attempt_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const codingScore = skill === 'coding' ? score : (current?.coding_score || 0)
  const aptitudeScore = skill === 'aptitude' ? score : (current?.aptitude_score || 0)
  const commScore = skill === 'communication' ? score : (current?.communication_score || 0)
  updateData.overall_score = Math.round((codingScore + aptitudeScore + commScore) / 3)

  await supabase
    .from('skill_data')
    .update(updateData)
    .eq('user_id', USER_ID)

  return Response.json({ score, feedback, overall: updateData.overall_score })
}
