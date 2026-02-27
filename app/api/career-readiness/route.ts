import { generateText } from 'ai'
import { createServerClient } from '@/lib/supabase/server'
import { USER_ID } from '@/lib/constants'

function getFallbackAnalysis(data: { coding_score: number; aptitude_score: number; communication_score: number; overall_score: number; attempt_count: number }) {
  const { coding_score, aptitude_score, communication_score, overall_score } = data
  const scores = { coding: coding_score, aptitude: aptitude_score, communication: communication_score }
  const sorted = Object.entries(scores).sort(([, a], [, b]) => a - b)
  const weakest = sorted[0]
  const strongest = sorted[sorted.length - 1]

  const readiness = overall_score >= 70 ? 'well-positioned' : overall_score >= 50 ? 'making progress toward being' : 'still building the foundation to be'

  return {
    jobReadiness: `With an overall score of ${overall_score}%, you are ${readiness} ready for entry-level tech positions. Your strongest area is ${strongest[0]} at ${strongest[1]}%, which is a solid asset. However, your ${weakest[0]} score of ${weakest[1]}% needs attention before you can confidently enter the job market. Companies typically look for well-rounded candidates, so bringing up your weaker areas while maintaining your strengths will be key.`,
    skillGaps: [
      `${weakest[0]} skills need the most improvement (currently ${weakest[1]}%)`,
      sorted[1][1] < 60 ? `${sorted[1][0]} is below the recommended threshold (${sorted[1][1]}%)` : `Consistency across all skill areas could be improved`,
      data.attempt_count < 5 ? 'Limited assessment data - take more assessments for a more accurate picture' : 'Focus on maintaining scores above 70% across all areas',
    ],
    priorityImprovements: [
      `Priority 1: Improve ${weakest[0]} from ${weakest[1]}% to at least 60%`,
      `Priority 2: ${sorted[1][1] < 70 ? `Boost ${sorted[1][0]} to 70%+` : `Maintain ${sorted[1][0]} performance`}`,
      `Priority 3: ${strongest[1] >= 70 ? `Keep ${strongest[0]} sharp with regular practice` : `Continue building all skills above 70%`}`,
    ],
  }
}

export async function GET() {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('skill_data')
    .select('*')
    .eq('user_id', USER_ID)
    .single()

  if (!data || data.overall_score === 0) {
    return Response.json({
      readiness: 0,
      analysis: {
        jobReadiness: 'No assessment data available yet. Take assessments to see your career readiness.',
        skillGaps: ['Complete a coding assessment', 'Complete an aptitude assessment', 'Complete a communication assessment'],
        priorityImprovements: ['Start with any assessment to begin tracking your progress.'],
      },
    })
  }

  const prompt = `You are a career readiness advisor. A student has the following skill scores (out of 100):
- C Programming (Coding): ${data.coding_score}
- Aptitude (Logic/Quant): ${data.aptitude_score}
- Communication: ${data.communication_score}
- Overall: ${data.overall_score}

Total assessments taken: ${data.attempt_count}

Provide a JSON response with:
- jobReadiness: a paragraph explaining how ready they are for entry-level tech jobs
- skillGaps: array of 2-3 specific skill gaps
- priorityImprovements: array of 2-3 ordered priority improvements

Be realistic and constructive. Return ONLY valid JSON.`

  try {
    const result = await generateText({
      model: 'openai/gpt-4o-mini',
      prompt,
    })
    const parsed = JSON.parse(result.text)
    return Response.json({
      readiness: data.overall_score,
      analysis: parsed,
    })
  } catch {
    return Response.json({
      readiness: data.overall_score,
      analysis: getFallbackAnalysis(data),
    })
  }
}
